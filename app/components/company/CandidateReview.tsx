import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Video,
  Clock,
  UserCircle,
  ChevronDown,
  ChevronUp,
  Play,
  CheckCircle2,
  Target,
  TrendingUp,
  AlertTriangle,
  Trash2,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { RecordingQuality } from "@/lib/recordingQuality";
import { useToast } from "@/app/components/hooks/useToast";

interface Feedback {
  content_score: number;
  style_score: number;
  overall_score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  content_analysis: string;
  style_analysis: string;
}

interface Session {
  id: string;
  user_id: string;
  job_role: string;
  question: string;
  status: string;
  overall_score: number | null;
  content_score?: number | null;
  style_score?: number | null;
  video_url: string | null;
  recording_quality?: RecordingQuality | null;
  completed_at?: string | null;
  created_at: string;
  ai_feedback: Feedback | null;
  interview_kit_id?: string | null;
  company_id?: string;
  updated_at?: string;
}

interface CandidateProfile {
  user_id: string;
  full_name: string;
  resume_summary?: string | null;
}

interface CandidateReviewProps {
  sessions: Session[];
  profiles?: CandidateProfile[];
  currentUserRole?: string | null;
  companyId?: string;
  onRefresh?: () => void;
}

type SessionStatusFilter = "all" | "completed" | "pending";

const scoreColor = (score: number) => {
  if (score >= 80) return "text-primary";
  if (score >= 60) return "text-yellow-400";
  return "text-destructive";
};

const scoreBg = (score: number) => {
  if (score >= 80) return "bg-primary/10 border-primary/20";
  if (score >= 60) return "bg-yellow-400/10 border-yellow-400/20";
  return "bg-destructive/10 border-destructive/20";
};

const qualityBadgeClass = (status?: RecordingQuality["status"] | null) => {
  if (status === "good") return "border-primary/30 bg-primary/10 text-primary";
  if (status === "poor") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }
  return "border-yellow-400/30 bg-yellow-400/10 text-yellow-500";
};

const CandidateReview = ({
  sessions,
  profiles = [],
  currentUserRole,
  companyId,
  onRefresh,
}: CandidateReviewProps) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<SessionStatusFilter>("completed");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [videoDialogSession, setVideoDialogSession] = useState<{
    id: string;
    url: string;
  } | null>(null);
  const canDeleteReviews = currentUserRole === "admin";

  const handleDeleteReview = async (session: Session) => {
    if (!canDeleteReviews) {
      toast({
        title: "Access denied",
        description: "Only admins can delete candidate reviews.",
        variant: "destructive",
      });
      return;
    }

    if (!companyId) {
      toast({
        title: "Missing company",
        description: "Refresh the dashboard and try again.",
        variant: "destructive",
      });
      return;
    }

    const confirmed = window.confirm(
      "Delete this candidate review? This removes the score, feedback, and recording from the company dashboard.",
    );

    if (!confirmed) return;

    setDeletingId(session.id);

    try {
      const response = await fetch(
        `/api/company/sessions/${encodeURIComponent(session.id)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companyId }),
        },
      );
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || "Failed to delete candidate review.");
      }

      if (expandedId === session.id) {
        setExpandedId(null);
      }

      if (videoDialogSession?.id === session.id) {
        setVideoDialogSession(null);
      }

      toast({
        title: "Review deleted",
        description: "The candidate review was removed.",
      });
      onRefresh?.();
    } catch (error) {
      toast({
        title: "Delete failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to delete candidate review.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredSessions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return sessions.filter((session) => {
      const matchesStatus =
        statusFilter === "all" || session.status === statusFilter;

      if (!matchesStatus) return false;

      if (!term) return true;

      const candidateName = profiles.find(
        (profile) => profile.user_id === session.user_id,
      )?.full_name;

      const haystack = [
        candidateName,
        session.user_id,
        session.job_role,
        session.question,
        session.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [profiles, searchTerm, sessions, statusFilter]);

  const sessionCounts = useMemo(
    () => ({
      all: sessions.length,
      completed: sessions.filter((s) => s.status === "completed").length,
      pending: sessions.filter((s) => s.status === "pending").length,
    }),
    [sessions],
  );

  const profileByUserId = useMemo(() => {
    return new Map(
      profiles.map((profile) => [profile.user_id, profile] as const),
    );
  }, [profiles]);

  const getProfileName = (userId: string) => {
    const profile = profileByUserId.get(userId);
    return profile?.full_name || null;
  };

  if (filteredSessions.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold font-display">
            Candidate Recordings
          </h2>
          <p className="text-sm text-muted-foreground">
            Review AI-scored candidate interview responses
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 max-w-md">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by candidate, role, or question"
              className="bg-secondary/30 border-border/50 focus:border-primary/50"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "completed", "pending"] as const).map((value) => (
              <Button
                key={value}
                variant={statusFilter === value ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setStatusFilter(value)}
                className="capitalize"
              >
                {value} ({sessionCounts[value]})
              </Button>
            ))}
          </div>
        </div>
        <Card className="glass-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-2xl bg-secondary/50">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== "completed"
                ? "No sessions match your filters."
                : "No candidate recordings yet."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {searchTerm || statusFilter !== "completed"
                ? "Try a broader search or switch to a different status filter."
                : "Recordings will appear here when candidates complete interviews linked to your company."}
            </p>
            {(searchTerm || statusFilter !== "completed") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("completed");
                }}
                className="mt-3"
              >
                Clear filters
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display">Candidate Recordings</h2>
        <p className="text-sm text-muted-foreground">
          {filteredSessions.length}{" "}
          {statusFilter === "completed"
            ? "completed interview"
            : statusFilter === "pending"
              ? "pending interview"
              : "candidate interview"}
          {filteredSessions.length !== 1 ? "s" : ""}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 max-w-md">
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by candidate, role, or question"
            className="bg-secondary/30 border-border/50 focus:border-primary/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "completed", "pending"] as const).map((value) => (
            <Button
              key={value}
              variant={statusFilter === value ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setStatusFilter(value)}
              className="capitalize"
            >
              {value} ({sessionCounts[value]})
            </Button>
          ))}
        </div>
      </div>
      {/* Video Dialog */}
      <Dialog
        open={!!videoDialogSession}
        onOpenChange={() => setVideoDialogSession(null)}
      >
        <DialogContent className="max-w-3xl bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="font-display">
              Candidate Recording
            </DialogTitle>
          </DialogHeader>
          {videoDialogSession && (
            <video
              controls
              autoPlay
              className="w-full bg-black rounded-lg aspect-video"
            >
              <source
                src={`/api/company/sessions/${encodeURIComponent(
                  videoDialogSession.id,
                )}/recording?companyId=${encodeURIComponent(companyId || "")}`}
              />
            </video>
          )}
        </DialogContent>
      </Dialog>

      <div className="space-y-4">
        {filteredSessions.map((session, i) => {
          const isExpanded = expandedId === session.id;
          const isCompleted = session.status === "completed";
          const candidateName = getProfileName(session.user_id);
          const feedback = session.ai_feedback;
          const candidateProfile = profileByUserId.get(session.user_id);
          const resumeSummary = candidateProfile?.resume_summary?.trim();
          const recordingUrl = session.video_url;
          const recordingQuality = session.recording_quality;

          return (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="transition-colors glass-card hover:border-primary/20 group">
                <CardHeader
                  className="pb-3 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : session.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center border w-11 h-11 rounded-xl bg-linear-to-br from-secondary to-secondary/50 border-border/30">
                        <UserCircle className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2 text-base font-display">
                          {candidateName ||
                            `Candidate ${session.user_id.slice(0, 8)}`}
                          <Badge
                            variant="secondary"
                            className="text-[10px] bg-secondary/50 border border-border/30 font-normal"
                          >
                            {session.job_role}
                          </Badge>
                          <Badge
                            variant={isCompleted ? "secondary" : "outline"}
                            className="text-[10px] font-normal capitalize"
                          >
                            {session.status}
                          </Badge>
                          {recordingQuality && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] font-normal capitalize ${qualityBadgeClass(
                                recordingQuality.status,
                              )}`}
                            >
                              Quality: {recordingQuality.status}
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 text-xs">
                          <Clock className="w-3 h-3" />
                          {new Date(
                            session.updated_at || session.created_at,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {session.overall_score != null && (
                        <div
                          className={`text-right px-3 py-1.5 rounded-lg border ${scoreBg(session.overall_score)}`}
                        >
                          <div
                            className={`text-xl font-bold font-display ${scoreColor(session.overall_score)}`}
                          >
                            {session.overall_score}
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            / 100
                          </span>
                        </div>
                      )}
                      {feedback ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-muted-foreground"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0 space-y-3">
                  {resumeSummary ? (
                    <div className="rounded-xl border border-border/30 bg-secondary/20 p-3">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Resume summary
                      </p>
                      <p className="text-sm leading-6 text-foreground">
                        {resumeSummary}
                      </p>
                    </div>
                  ) : null}

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <span className="font-medium text-foreground">Q:</span>{" "}
                    {session.question}
                  </p>

                  {feedback?.content_score != null &&
                    feedback?.style_score != null && (
                      <div className="grid grid-cols-2 gap-4 pt-1">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                              Content
                            </span>
                            <span
                              className={scoreColor(feedback.content_score)}
                            >
                              {feedback.content_score}%
                            </span>
                          </div>
                          <Progress
                            value={feedback.content_score}
                            className="h-1.5"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                              Clarity
                            </span>
                            <span className={scoreColor(feedback.style_score)}>
                              {feedback.style_score}%
                            </span>
                          </div>
                          <Progress
                            value={feedback.style_score}
                            className="h-1.5"
                          />
                        </div>
                      </div>
                    )}

                  {recordingQuality && (
                    <div className="rounded-lg border border-border/30 bg-secondary/15 p-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium text-foreground">
                          Recording quality
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 capitalize ${qualityBadgeClass(
                            recordingQuality.status,
                          )}`}
                        >
                          {recordingQuality.status}
                        </span>
                        <span className="text-muted-foreground">
                          {recordingQuality.durationSeconds}s
                        </span>
                      </div>
                      {recordingQuality.warnings.length > 0 ? (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                          {recordingQuality.warnings.map((warning) => (
                            <li key={warning}>{warning}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs text-muted-foreground">
                          No major quality issues detected.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2 border-t border-border/20">
                    {recordingUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs gap-1.5 border-primary/20 text-primary hover:bg-primary/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVideoDialogSession({
                            id: session.id,
                            url: recordingUrl,
                          });
                        }}
                      >
                        <Play className="w-3 h-3" /> Watch Recording
                      </Button>
                    )}
                    {feedback && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs gap-1.5 border-border/30 text-muted-foreground hover:text-foreground"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(isExpanded ? null : session.id);
                        }}
                      >
                        <Target className="w-3 h-3" />{" "}
                        {isExpanded ? "Hide" : "View"} Feedback
                      </Button>
                    )}
                    {canDeleteReviews && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={deletingId === session.id}
                        className="text-xs gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteReview(session);
                        }}
                      >
                        {deletingId === session.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                        Delete
                      </Button>
                    )}
                    {!isCompleted && (
                      <span className="text-xs text-muted-foreground">
                        Waiting for the candidate to submit this interview.
                      </span>
                    )}
                  </div>

                  {/* Expanded feedback section */}
                  <AnimatePresence>
                    {isExpanded && feedback && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 space-y-4 border-t border-border/20">
                          {/* Summary */}
                          <div className="p-3 border rounded-lg bg-secondary/30 border-border/20">
                            <p className="text-sm text-foreground">
                              {feedback.summary}
                            </p>
                          </div>

                          {/* Strengths & Improvements */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <h4 className="text-xs font-semibold text-primary flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />{" "}
                                Strengths
                              </h4>
                              <ul className="space-y-1.5">
                                {feedback.strengths?.map((s, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-xs text-muted-foreground"
                                  >
                                    <TrendingUp className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <h4 className="text-xs font-semibold text-yellow-400 flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5" /> Areas
                                to Improve
                              </h4>
                              <ul className="space-y-1.5">
                                {feedback.improvements?.map((s, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2 text-xs text-muted-foreground"
                                  >
                                    <AlertTriangle className="w-3 h-3 text-yellow-400 mt-0.5 shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Detailed Analysis */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="p-3 space-y-1 border rounded-lg bg-secondary/20 border-border/10">
                              <h4 className="text-xs font-semibold text-foreground">
                                Content Analysis
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                {feedback.content_analysis}
                              </p>
                            </div>
                            <div className="p-3 space-y-1 border rounded-lg bg-secondary/20 border-border/10">
                              <h4 className="text-xs font-semibold text-foreground">
                                Clarity Analysis
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                {feedback.style_analysis}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default CandidateReview;
