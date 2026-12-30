import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/profileSchema";

export const dynamic = "force-dynamic";

const RECORDINGS_BUCKET = "interview-recordings";
const SIGNED_URL_TTL_SECONDS = 120;

type RouteContext = { params: Promise<{ sessionId: string }> };
type SessionRow = {
  id: string;
  company_id?: string | null;
  interview_kit_id?: string | null;
  video_url?: string | null;
};

function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;
}

function getStoragePath(value: string) {
  if (!value.startsWith("http://") && !value.startsWith("https://")) {
    return decodeURIComponent(value).replace(/^\/+/, "") || null;
  }

  try {
    const path = decodeURIComponent(new URL(value).pathname);
    const prefixes = [
      `/storage/v1/object/public/${RECORDINGS_BUCKET}/`,
      `/storage/v1/object/sign/${RECORDINGS_BUCKET}/`,
    ];
    const prefix = prefixes.find((item) => path.includes(item));
    return prefix ? path.split(prefix)[1] || null : null;
  } catch {
    return null;
  }
}

async function canAccessCompany(
  client: SupabaseClient,
  userId: string,
  companyId: string,
) {
  const { data: member, error: memberError } = await client
    .from("company_members")
    .select("company_id")
    .eq("company_id", companyId)
    .eq("user_id", userId)
    .maybeSingle();
  if (memberError) throw memberError;
  if (member) return true;

  const { data: ownedCompany, error: ownerError } = await client
    .from("companies")
    .select("id")
    .eq("id", companyId)
    .eq("created_by", userId)
    .maybeSingle();
  if (ownerError) throw ownerError;
  return Boolean(ownedCompany);
}

async function sessionBelongsToCompany(
  admin: SupabaseClient,
  session: SessionRow,
  companyId: string,
) {
  if (session.company_id === companyId) return true;
  if (!session.interview_kit_id) return false;

  const { data: kit, error } = await admin
    .from("interview_kits")
    .select("company_id")
    .eq("id", session.interview_kit_id)
    .maybeSingle();
  if (error) throw error;
  return kit?.company_id === companyId;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const companyId = request.nextUrl.searchParams.get("companyId")?.trim();
    const { sessionId } = await context.params;
    if (!companyId || !sessionId?.trim()) {
      return NextResponse.json(
        { error: "Company and session are required" },
        { status: 400 },
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      return NextResponse.json({ error: "Missing Supabase configuration" }, { status: 500 });
    }

    const cookieStore = await cookies();
    const client = createServerClient(url, anonKey, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (values) => values.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        }),
      },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await canAccessCompany(client, user.id, companyId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Private recording playback needs server storage configuration." },
        { status: 500 },
      );
    }

    const { data: session, error: sessionError } = await admin
      .from("interview_sessions")
      .select("id, company_id, interview_kit_id, video_url")
      .eq("id", sessionId.trim())
      .maybeSingle();
    if (sessionError) throw sessionError;
    if (!session || !(await sessionBelongsToCompany(admin, session as SessionRow, companyId))) {
      return NextResponse.json({ error: "Candidate review not found" }, { status: 404 });
    }

    const storagePath = session.video_url ? getStoragePath(session.video_url) : null;
    if (!storagePath) {
      return NextResponse.json({ error: "Recording not found" }, { status: 404 });
    }

    const { data, error } = await admin.storage
      .from(RECORDINGS_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);
    if (error || !data?.signedUrl) {
      return NextResponse.json(
        { error: getErrorMessage(error) || "Could not authorize recording playback" },
        { status: 500 },
      );
    }

    return NextResponse.redirect(data.signedUrl, {
      status: 307,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) || "Unable to load candidate recording" },
      { status: 500 },
    );
  }
}
