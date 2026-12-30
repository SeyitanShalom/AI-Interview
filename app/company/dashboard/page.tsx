"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/app/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import {
  AlertTriangle,
  Building2,
  KeyRound,
  FileText,
  UsersRound,
  Video,
  BarChart3,
  LayoutDashboard,
  CheckCircle2,
  Clock3,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import InviteCodeManager from "@/app/components/company/InviteCodeManager";
import InterviewKitBuilder from "@/app/components/company/InterviewKitBuilder";
import ApplicantsManager from "@/app/components/company/ApplicantsManager";
import CandidateReview from "@/app/components/company/CandidateReview";
import AnalyticsCharts from "@/app/components/company/AnalyticsCharts";
import {
  isMissingProfileNameColumn,
  isMissingProfileResumeColumn,
} from "@/lib/profileSchema";
import { RecordingQuality } from "@/lib/recordingQuality";

const getReadableError = (error: unknown) => {
  if (!error) return null;
  if (typeof error === "string") return error;

  const err = error as { message?: string; code?: string };
  if (err.message && err.code) return `${err.code}: ${err.message}`;
  if (err.message) return err.message;
  return "Unexpected error while loading company data.";
};

interface CompanyMember {
  id: string;
  role: string;
  user_id: string;
  joined_at: string;
}

interface InterviewKit {
  id: string;
  title: string;
  job_role: string;
  questions: string[];
  created_at: string;
  [key: string]: unknown;
}

interface SessionFeedback {
  content_score: number;
  style_score: number;
  overall_score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  content_analysis: string;
  style_analysis: string;
}

interface CompanySession {
  id: string;
  user_id: string;
  job_role: string;
  question: string;
  status: string;
  overall_score: number | null;
  content_score: number | null;
  style_score: number | null;
  video_url: string | null;
  recording_quality?: RecordingQuality | null;
  completed_at: string | null;
  created_at: string;
  ai_feedback: SessionFeedback | null;
  interview_kit_id?: string | null;
  company_id?: string;
  updated_at?: string;
}

interface CandidateProfileSummary {
  user_id: string;
  full_name: string;
  resume_summary: string | null;
}

const CompanyDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [company, setCompany] = useState<{
    id: string;
    name: string;
    invite_code: string;
  } | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [members, setMembers] = useState<CompanyMember[]>([]);
  const [kits, setKits] = useState<InterviewKit[]>([]);
  const [openingCount, setOpeningCount] = useState<number | null>(null);
  const [sessions, setSessions] = useState<CompanySession[]>([]);
  const [candidateProfiles, setCandidateProfiles] = useState<
    CandidateProfileSummary[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [accessIssue, setAccessIssue] = useState<string | null>(null);
  const [sessionSchemaIssue, setSessionSchemaIssue] = useState<string | null>(
    null,
  );

  const handleOpeningsChange = useCallback((count: number | null) => {
    setOpeningCount(count);
  }, []);

  const fetchData = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setCompany(null);
      setMembers([]);
      setKits([]);
      setOpeningCount(null);
      setSessions([]);
      setCandidateProfiles([]);
      setAccessIssue(null);
      setSessionSchemaIssue(null);
      setUserRole(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      setAccessIssue(null);
      setSessionSchemaIssue(null);

      const { data: memberRows, error: memberError } = await supabase
        .from("company_members")
        .select("company_id, role")
        .eq("user_id", user.id);

      if (memberError) {
        throw new Error(
          `company_members lookup failed: ${memberError.message}`,
        );
      }

      let companyId: string | null = null;

      if (memberRows && memberRows.length > 0) {
        companyId = memberRows[0].company_id;
        setUserRole(memberRows[0].role ?? null);
      } else {
        const { data: ownedCompanies, error: ownedError } = await supabase
          .from("companies")
          .select("id")
          .eq("created_by", user.id);

        if (ownedError) {
          throw new Error(
            `companies owner lookup failed: ${ownedError.message}`,
          );
        }

        if (ownedCompanies && ownedCompanies.length > 0) {
          companyId = ownedCompanies[0].id;
          // If user is the creator, they should be admin
          setUserRole("admin");
        }
      }

      // Attempt to recover company linkage for users who verified email later
      // and still have pending metadata from signup/join.
      if (!companyId) {
        const pendingCompanyId = user.user_metadata?.pending_company_id as
          | string
          | undefined;
        const pendingCompanyName = user.user_metadata?.pending_company_name as
          | string
          | undefined;

        if (pendingCompanyId) {
          const { data: pendingMembership, error: pendingMembershipError } =
            await supabase
              .from("company_members")
              .select("company_id")
              .eq("user_id", user.id)
              .eq("company_id", pendingCompanyId)
              .maybeSingle();

          if (pendingMembershipError) {
            throw new Error(
              `pending membership lookup failed: ${pendingMembershipError.message}`,
            );
          }

          if (!pendingMembership) {
            const { error: insertPendingError } = await supabase
              .from("company_members")
              .insert({
                company_id: pendingCompanyId,
                user_id: user.id,
                role: "member",
              });

            if (insertPendingError) {
              throw new Error(
                `pending membership insert failed: ${insertPendingError.message}`,
              );
            }
          }

          companyId = pendingCompanyId;
        } else if (pendingCompanyName) {
          const { data: existingCompany, error: existingCompanyError } =
            await supabase
              .from("companies")
              .select("id")
              .eq("created_by", user.id)
              .maybeSingle();

          if (existingCompanyError) {
            throw new Error(
              `pending company lookup failed: ${existingCompanyError.message}`,
            );
          }

          let createdCompanyId = existingCompany?.id;

          if (!createdCompanyId) {
            const { data: createdCompany, error: createCompanyError } =
              await supabase
                .from("companies")
                .insert({
                  name: pendingCompanyName,
                  created_by: user.id,
                })
                .select("id")
                .single();

            if (createCompanyError) {
              throw new Error(
                `pending company create failed: ${createCompanyError.message}`,
              );
            }

            createdCompanyId = createdCompany?.id;
          }

          if (createdCompanyId) {
            const { data: adminMembership, error: adminMembershipError } =
              await supabase
                .from("company_members")
                .select("company_id")
                .eq("user_id", user.id)
                .eq("company_id", createdCompanyId)
                .maybeSingle();

            if (adminMembershipError) {
              throw new Error(
                `admin membership lookup failed: ${adminMembershipError.message}`,
              );
            }

            if (!adminMembership) {
              const { error: insertAdminError } = await supabase
                .from("company_members")
                .insert({
                  company_id: createdCompanyId,
                  user_id: user.id,
                  role: "admin",
                });

              if (insertAdminError) {
                throw new Error(
                  `admin membership insert failed: ${insertAdminError.message}`,
                );
              }
            }

            setUserRole("admin");
            companyId = createdCompanyId;
          }
        }
      }

      if (!companyId) {
        setCompany(null);
        setSessionSchemaIssue(null);
        return;
      }

      const [companyRes, membersRes, kitsRes] = await Promise.all([
        supabase
          .from("companies")
          .select("id, name, invite_code")
          .eq("id", companyId)
          .maybeSingle(),
        supabase
          .from("company_members")
          .select("*")
          .eq("company_id", companyId),
        supabase
          .from("interview_kits")
          .select("*")
          .eq("company_id", companyId)
          .order("created_at", { ascending: false }),
      ]);

      if (companyRes.error && companyRes.error.code === "42703") {
        // Older schema may not include invite_code yet; fallback prevents false
        // no-company state.
        const { data: legacyCompany, error: legacyCompanyError } =
          await supabase
            .from("companies")
            .select("id, name")
            .eq("id", companyId)
            .maybeSingle();

        if (legacyCompanyError) {
          throw new Error(
            `company lookup failed: ${legacyCompanyError.message}`,
          );
        }

        if (legacyCompany) {
          setCompany({ ...legacyCompany, invite_code: "" });
        }
      } else if (companyRes.error) {
        throw new Error(`company lookup failed: ${companyRes.error.message}`);
      } else if (companyRes.data) {
        setCompany(companyRes.data);
      }

      if (membersRes.error) {
        throw new Error(
          `company members load failed: ${membersRes.error.message}`,
        );
      }

      if (kitsRes.error) {
        throw new Error(`interview kits load failed: ${kitsRes.error.message}`);
      }

      if (membersRes.data) setMembers(membersRes.data as CompanyMember[]);
      if (membersRes.data) {
        const me = (membersRes.data as CompanyMember[]).find(
          (m) => m.user_id === user.id,
        );
        if (me) setUserRole(me.role ?? null);
      }
      const companyKits = (kitsRes.data ?? []) as InterviewKit[];
      if (kitsRes.data) setKits(companyKits);

      const sessionsResponse = await fetch(
        `/api/company/sessions?companyId=${encodeURIComponent(companyId)}`,
      );
      const sessionsPayload = (await sessionsResponse
        .json()
        .catch(() => ({}))) as {
        sessions?: CompanySession[];
        schemaIssue?: string | null;
        error?: string;
      };

      if (!sessionsResponse.ok) {
        throw new Error(
          sessionsPayload.error || "Company sessions could not be loaded.",
        );
      }

      const companySessions = sessionsPayload.sessions ?? [];
      setSessions(companySessions);
      setSessionSchemaIssue(sessionsPayload.schemaIssue ?? null);

      // Fetch candidate profiles for completed sessions
      const userIds = [
        ...new Set(
          companySessions
            .filter((s) => s.status === "completed")
            .map((s) => s.user_id),
        ),
      ];

      if (userIds.length > 0) {
        let { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("user_id, full_name, resume_summary")
          .in("user_id", userIds);

        if (profilesError) {
          const isMissingName = isMissingProfileNameColumn(profilesError);
          const isMissingResume = isMissingProfileResumeColumn(profilesError);

          if (!isMissingName && !isMissingResume) {
            throw new Error(
              `candidate profiles load failed: ${profilesError.message}`,
            );
          }

          const fallbackColumns = [
            "user_id",
            !isMissingName ? "full_name" : null,
            !isMissingResume ? "resume_summary" : null,
          ]
            .filter(Boolean)
            .join(", ");

          const fallback = await supabase
            .from("profiles")
            .select(fallbackColumns)
            .in("user_id", userIds);

          profilesData = fallback.data?.map(
            (profile: {
              user_id: string;
              full_name?: string | null;
              resume_summary?: string | null;
            }) => ({
              user_id: profile.user_id,
              full_name: profile.full_name ?? "",
              resume_summary: profile.resume_summary ?? null,
            }),
          );
          profilesError = fallback.error;

          if (profilesError) {
            throw new Error(
              `candidate profiles load failed: ${profilesError.message}`,
            );
          }
        }

        if (profilesData) {
          setCandidateProfiles(profilesData as CandidateProfileSummary[]);
        }
      } else {
        setCandidateProfiles([]);
      }
    } catch (error) {
      setCompany(null);
      setMembers([]);
      setKits([]);
      setOpeningCount(null);
      setSessions([]);
      setCandidateProfiles([]);
      setAccessIssue(getReadableError(error));
      setSessionSchemaIssue(null);
      setUserRole(null);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const setupCompletedSteps = [
    kits.length > 0,
    (openingCount ?? 0) > 0 || sessions.length > 0,
    sessions.some((session) => session.status === "completed"),
  ].filter(Boolean).length;

  if (initialLoad) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="relative">
          <div className="w-12 h-12 border-2 rounded-full border-primary/30 border-t-primary animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full animate-pulse-glow bg-primary/10" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-150 h-150 bg-primary/3 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-100 h-100 bg-primary/2 rounded-full blur-[100px]" />
      </div>

      {/* Navbar
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="container flex items-center justify-between h-16 px-6 mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-[0_0_20px_-4px_hsl(var(--primary)/0.4)]">
              <Building2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight font-display">
              InterviewAI
            </span>
            {company && (
              <span className="hidden ml-1 text-sm text-muted-foreground sm:inline">
                · {company.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user?.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </div>
      </nav> */}

      <div className="container relative z-10 px-6 py-8 mx-auto mt-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="mb-1 text-3xl font-bold tracking-tight font-display">
            {company?.name || "Company workspace"}
          </h1>
          <p className="mb-2 text-muted-foreground">
            Set up roles, collect interview responses, and review candidates.
          </p>
          {company && (
            <div className="mb-8 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {company.name}
                </span>
                <span className="px-2 py-1 text-xs rounded-full bg-secondary text-secondary-foreground">
                  Role: {userRole ?? "—"}
                </span>
              </div>
              {sessionSchemaIssue && (
                <div className="flex max-w-3xl items-start gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-sm text-yellow-800 dark:text-yellow-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{sessionSchemaIssue}</span>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {!company ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16 text-center"
          >
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-5 rounded-2xl bg-secondary/50">
              <Building2 className="w-10 h-10 text-muted-foreground" />
            </div>
            <p className="mb-4 text-muted-foreground">
              No company found for this account.
            </p>
            {accessIssue && (
              <p className="max-w-xl mx-auto mb-4 text-xs text-destructive/90">
                Could not load company data: {accessIssue}
              </p>
            )}
            <div className="flex items-center justify-center gap-3">
              <Button variant="secondary" onClick={fetchData}>
                Retry
              </Button>
              <Button
                variant="outline"
                className="glow-border"
                onClick={() => router.push("/company/auth")}
              >
                Register or Join a Company
              </Button>
            </div>
          </motion.div>
        ) : (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="gap-5 sm:gap-6"
          >
            <TabsList className="grid h-auto min-h-fit w-full max-w-full grid-cols-2 gap-1 rounded-lg border bg-secondary/10 p-1 dark:bg-secondary/30 backdrop-blur-sm border-border/30 group-data-horizontal/tabs:h-auto sm:flex sm:flex-wrap sm:justify-start">
              <TabsTrigger
                value="overview"
                className="h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:h-8 sm:justify-center sm:text-sm"
              >
                <LayoutDashboard className="w-4 h-4" /> Overview
              </TabsTrigger>
              <TabsTrigger
                value="team"
                className="h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:h-8 sm:justify-center sm:text-sm"
              >
                <KeyRound className="w-4 h-4" />
                <span className="sm:hidden">Team</span>
                <span className="hidden sm:inline">Team & Invite</span>
              </TabsTrigger>
              <TabsTrigger
                value="kits"
                className="h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:h-8 sm:justify-center sm:text-sm"
              >
                <FileText className="w-4 h-4" />
                <span className="sm:hidden">Kits</span>
                <span className="hidden sm:inline">Interview Kits</span>
              </TabsTrigger>
              <TabsTrigger
                value="applicants"
                className="h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:h-8 sm:justify-center sm:text-sm"
              >
                <UsersRound className="w-4 h-4" /> Applicants
              </TabsTrigger>
              <TabsTrigger
                value="review"
                className="h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:h-8 sm:justify-center sm:text-sm"
              >
                <Video className="w-4 h-4" />
                <span className="sm:hidden">Reviews</span>
                <span className="hidden sm:inline">Candidate Review</span>
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="col-span-2 h-9 min-w-0 flex-none justify-start gap-1 px-2 text-xs transition-[background-color,color,box-shadow] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.4)] sm:col-span-1 sm:h-8 sm:justify-center sm:text-sm"
              >
                <BarChart3 className="w-4 h-4" /> Analytics
              </TabsTrigger>
            </TabsList>

            {activeTab !== "overview" && setupCompletedSteps < 3 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm text-foreground">
                    <span className="font-medium">Getting started:</span>{" "}
                    {setupCompletedSteps} of 3 steps complete
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setActiveTab("overview")} className="shrink-0 gap-2">
                  View setup <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            <motion.div
              className="pt-1 sm:pt-0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <TabsContent value="overview">
                <div className="space-y-6">
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: "Interview kits", value: kits.length, icon: FileText },
                      { label: "Team members", value: members.length, icon: UsersRound },
                      {
                        label: "Completed interviews",
                        value: sessions.filter((session) => session.status === "completed").length,
                        icon: CheckCircle2,
                      },
                      {
                        label: "Awaiting responses",
                        value: sessions.filter((session) => session.status === "pending").length,
                        icon: Clock3,
                      },
                    ].map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="rounded-xl border border-border/40 bg-card/50 p-4"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{label}</span>
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <p className="font-display text-2xl font-bold">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    {(() => {
                      const setupSteps = [
                        {
                          title: "Create an interview kit",
                          description: "Choose a role and add the questions candidates will answer.",
                          complete: kits.length > 0,
                          tab: "kits",
                          action: "Open interview kits",
                          icon: FileText,
                        },
                        {
                          title: "Share it or open a role",
                          description: "Create an opening linked to this kit, or share its interview link from Interview Kits.",
                          complete: (openingCount ?? 0) > 0 || sessions.length > 0,
                          tab: "applicants",
                          action: "Set up an opening",
                          icon: UsersRound,
                        },
                        {
                          title: "Review a candidate response",
                          description: "Watch the recording and read the feedback when a response arrives.",
                          complete: sessions.some((session) => session.status === "completed"),
                          tab: "review",
                          action: "Open candidate review",
                          icon: Video,
                        },
                      ];
                      const completedSteps = setupSteps.filter((step) => step.complete).length;

                      return (
                        <section
                          aria-labelledby="getting-started-title"
                          className="rounded-2xl border border-primary/20 bg-linear-to-br from-primary/8 via-card/70 to-card p-5 sm:p-7"
                        >
                          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="mb-1 text-xs font-semibold tracking-[0.16em] text-primary">
                                {completedSteps === setupSteps.length ? "Setup complete" : "Getting started"}
                              </p>
                              <h2 id="getting-started-title" className="text-xl font-semibold font-display">
                                {completedSteps === setupSteps.length ? "Your first interview is underway" : "Run your first interview"}
                              </h2>
                              <p className="mt-1 text-sm text-muted-foreground">
                                {completedSteps === setupSteps.length
                                  ? "Your team has completed each setup step. You can revisit any part of the workflow below."
                                  : "A short path from setup to reviewing a real candidate."}
                              </p>
                            </div>
                            <span className="rounded-full border border-border/50 bg-background/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                              {completedSteps} of {setupSteps.length} complete
                            </span>
                          </div>

                          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-secondary/60" role="progressbar" aria-label="Getting started progress" aria-valuemin={0} aria-valuemax={setupSteps.length} aria-valuenow={completedSteps}>
                            <div
                              className="h-full rounded-full bg-primary transition-[width] duration-300"
                              style={{ width: `${(completedSteps / setupSteps.length) * 100}%` }}
                            />
                          </div>

                          <ol className="space-y-2">
                            {setupSteps.map((step, index) => {
                              const Icon = step.icon;
                              return (
                                <li key={step.title}>
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab(step.tab)}
                                    className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-left transition-colors hover:border-border/50 hover:bg-background/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${step.complete ? "bg-primary/15 text-primary" : "bg-secondary/50 text-muted-foreground"}`}>
                                      {step.complete ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className={`block text-sm font-medium ${step.complete ? "text-muted-foreground" : "text-foreground"}`}>
                                        {index + 1}. {step.title}
                                      </span>
                                      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                                        {step.description}
                                      </span>
                                    </span>
                                    <span className="hidden shrink-0 items-center gap-1 text-xs font-medium text-primary sm:flex">
                                      {step.complete ? "Done" : step.action}
                                      {!step.complete && <ArrowRight className="h-3.5 w-3.5" />}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ol>
                        </section>
                      );
                    })()}

                    <div className="rounded-2xl border border-border/40 bg-card/50 p-6">
                      <h2 className="mb-4 font-semibold font-display">Workspace shortcuts</h2>
                      <div className="space-y-2">
                        {[
                          { label: "Interview kits", description: "Create and share question sets", value: "kits", icon: FileText },
                          { label: "Applicants", description: "Manage openings and applications", value: "applicants", icon: UsersRound },
                          { label: "Candidate review", description: "Watch responses and read feedback", value: "review", icon: Video },
                          { label: "Analytics", description: "See activity and score trends", value: "analytics", icon: BarChart3 },
                        ].map(({ label, description, value, icon: Icon }) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setActiveTab(value)}
                            className="flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:border-border/50 hover:bg-secondary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Icon className="h-4 w-4 shrink-0 text-primary" />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium">{label}</span>
                              <span className="block text-xs text-muted-foreground">{description}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="team">
                {loading ? (
                  <div className="space-y-6">
                    <div className="h-40 rounded-xl bg-secondary/30 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                  </div>
                ) : (
                  <InviteCodeManager
                    company={company}
                    members={members}
                    onRefresh={fetchData}
                    currentUserRole={userRole}
                  />
                )}
              </TabsContent>

              <TabsContent value="kits">
                {loading ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                  </div>
                ) : (
                  <InterviewKitBuilder
                    companyId={company.id}
                    kits={kits}
                    onRefresh={fetchData}
                    currentUserRole={userRole}
                  />
                )}
              </TabsContent>

              <TabsContent value="applicants">
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-28 rounded-xl bg-secondary/20 animate-pulse" />
                  </div>
                ) : (
                  <ApplicantsManager
                    companyId={company.id}
                    kits={kits}
                    currentUserRole={userRole}
                    onOpeningsChange={handleOpeningsChange}
                  />
                )}
              </TabsContent>

              <TabsContent value="review">
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-20 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-20 rounded-xl bg-secondary/20 animate-pulse" />
                    <div className="h-20 rounded-xl bg-secondary/20 animate-pulse" />
                  </div>
                ) : (
                  <CandidateReview
                    sessions={sessions}
                    profiles={candidateProfiles}
                    currentUserRole={userRole}
                    companyId={company.id}
                    onRefresh={fetchData}
                  />
                )}
              </TabsContent>

              <TabsContent value="analytics">
                {loading ? (
                  <div className="h-64 rounded-xl bg-secondary/20 animate-pulse" />
                ) : (
                  <AnalyticsCharts
                    sessions={sessions}
                    currentUserRole={userRole}
                  />
                )}
              </TabsContent>
            </motion.div>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;
