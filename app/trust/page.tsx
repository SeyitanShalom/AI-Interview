import Link from "next/link";
import { ArrowLeft, BrainCircuit, Database, Eye, FileLock2, UserRoundCheck } from "lucide-react";
import Footer from "@/app/components/landing/Footer";

const sections = [
  {
    icon: BrainCircuit,
    title: "How feedback is produced",
    body: "When an AI provider is configured and there is enough transcript text, the submitted transcript, interview question, and role context are sent to OpenAI or Gemini to generate feedback against the interview rubric. Practice feedback may also include the candidate’s saved resume summary and target roles. Company interview feedback does not include that practice resume context. Transcription may happen in the browser, on the server with local Whisper, or through Gemini cloud transcription, depending on the deployment settings. If the AI feedback service is unavailable, the app uses a local baseline rubric and shows the candidate a notice. Scores are guidance based on the available transcript and can be incomplete or wrong. Provider retention depends on the provider’s applicable plan and settings; the app does not set one retention rule across providers.",
  },
  {
    icon: UserRoundCheck,
    title: "People make hiring decisions",
    body: "Company reviewers can read submitted transcripts, view recordings, and consider the generated feedback. The app does not automatically accept or reject candidates. Authorized hiring team members remain responsible for reviewing evidence and making hiring decisions.",
  },
  {
    icon: Eye,
    title: "What candidates agree to share",
    body: "Before submitting an interview, candidates see a consent step explaining that their recording and transcript are stored and may be processed by configured AI services. For a company interview, the authorized hiring team can review the submission. A public application form separately asks permission to share the applicant’s name, email, optional phone number, and note with the company for that role.",
  },
  {
    icon: Database,
    title: "Storage and access",
    body: "Interview records and uploaded resumes are stored in Supabase. The app stores interview transcripts, feedback, role and question details, submission status, and—when recording upload succeeds—the audio or video file. Resume uploads can be converted into extracted text, a summary, and suggested roles. Recordings and resume files are configured as private storage objects and are served only through authenticated app routes or short-lived signed links. Company reviewers can access submissions associated with their workspace; the review screen can also show a candidate’s saved resume summary when one is present on their profile.",
  },
  {
    icon: FileLock2,
    title: "Retention and deletion today",
    body: "The app does not currently run an automatic time-based deletion schedule. Candidates can delete their own interview sessions from the dashboard and remove their uploaded resume from the profile page. Company admins can delete company interview reviews. Deleting a session removes its stored recording when a file is present. Account-wide deletion and a self-service retention schedule are not currently available, so contact the workspace owner to discuss account data removal.",
  },
];

export default function TrustPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border/40">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.13),transparent_52%)]" />
        <div className="relative mx-auto max-w-5xl px-6 pb-16 pt-28 md:pb-20 md:pt-36">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to InterviewAI
          </Link>
          <p className="mb-3 text-sm font-semibold tracking-[0.18em] text-primary">AI &amp; data</p>
          <h1 className="max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">Clear expectations for every interview</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Here is how feedback, human review, candidate information, and deletion work in the product today.</p>
          <p className="mt-5 text-sm text-muted-foreground">This page describes current app behavior. Company teams should share it with candidates before inviting them to submit an interview.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-12 md:grid-cols-2 md:py-16">
        {sections.map(({ icon: Icon, title, body }, index) => (
          <article key={title} className={`rounded-2xl border border-border/60 bg-card/70 p-6 shadow-sm ${index === sections.length - 1 ? "md:col-span-2" : ""}`}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold">Need something removed?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">Use the profile and session deletion controls available in your account. For account-wide removal or a company workspace request, contact your workspace administrator.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/candidate/profile" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">Manage candidate data</Link>
            <Link href="/pricing" className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary">Explore the product</Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
