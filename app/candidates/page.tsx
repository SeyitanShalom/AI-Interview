"use client";
import { motion } from "framer-motion";
import { Button } from "@/app/components/ui/button";
import {
  Video,
  ArrowRight,
  Brain,
  BarChart3,
  MessageSquare,
  Target,
  Clock,
  Shield,
} from "lucide-react";
// import Navbar from "@/app/components/landing/Navbar";
import Footer from "@/app/components/landing/Footer";
import ProductScreenshotGallery, {
  type ProductScreenshot,
} from "@/app/components/landing/ProductScreenshotGallery";

const candidateScreenshots: ProductScreenshot[] = [
  {
    title: "Choose a practice session",
    description: "Select your role and set how many questions you want to answer.",
    src: "/Candidate%20home%20page.png",
    alt: "Candidate practice dashboard with role and question-count settings",
    width: 1746,
    height: 863,
  },
  {
    title: "Get ready to record",
    description: "Review the interview prompt and check your camera before starting.",
    src: "/Before%20the%20interview.png",
    alt: "Candidate pre-interview screen showing the prompt and camera setup",
    width: 1164,
    height: 897,
  },
  {
    title: "Answer the question",
    description: "See the current prompt while recording your response.",
    src: "/candidate-during-preview.png",
    alt: "Candidate recording screen with the participant's face anonymized",
    width: 1196,
    height: 900,
  },
  {
    title: "Review before submitting",
    description: "Play back your recording, retake it, or submit it for feedback.",
    src: "/candidate-after-preview.png",
    alt: "Candidate recording playback screen with the participant's face anonymized",
    width: 918,
    height: 834,
  },
  {
    title: "Learn from your feedback",
    description: "Review strengths, rubric scores, and areas to improve after practice.",
    src: "/Submission%20and%20review.png",
    alt: "Candidate feedback screen showing an overall assessment and rubric breakdown",
    width: 666,
    height: 913,
  },
];

const features = [
  {
    icon: Brain,
    title: "AI-Powered Mock Interviews",
    desc: "Practice role-specific interview questions with an AI interviewer.",
  },
  {
    icon: Video,
    title: "Video Recording & Playback",
    desc: "Record your answers and revisit completed sessions from your history.",
  },
  {
    icon: MessageSquare,
    title: "AI and Rubric Feedback",
    desc: "Review AI feedback when available, or baseline rubric guidance if the AI service is unavailable.",
  },
  {
    icon: BarChart3,
    title: "Session History",
    desc: "Keep track of past practice sessions and revisit their feedback.",
  },
  {
    icon: Target,
    title: "Role-Specific Questions",
    desc: "Choose a job role and practice with questions tailored to that role.",
  },
  {
    icon: Clock,
    title: "Practice Anytime",
    desc: "Complete practice sessions on your own schedule.",
  },
];

const steps = [
  {
    num: "01",
    title: "Create an Account",
    desc: "Create your candidate account.",
  },
  {
    num: "02",
    title: "Pick Your Role",
    desc: "Choose the job role and difficulty level you want to practice.",
  },
  {
    num: "03",
    title: "Start Practicing",
    desc: "Begin an AI-powered mock interview with video recording.",
  },
  {
    num: "04",
    title: "Get Feedback",
    desc: "Review AI-generated feedback and improve for your real interview.",
  },
];

const ForCandidates = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* <Navbar /> */}

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(183_100%_32%/0.08)_0%,_transparent_60%)]" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-[500px] h-[500px] bg-primary/5 blur-[120px]" />

        <div className="container relative z-10 px-6 mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 mb-6"
          >
          <div className="w-12 h-[.8px] md:h-px bg-primary"></div>

            <Video className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              For Candidates
            </span>
          <div className="w-12 h-[.8px] md:h-px bg-primary"></div>

          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[0.95] mb-6"
          >
            Your AI
            <br />
            <span className="text-transparent text-gradient-primary bg-clip-text">
              Interview Coach
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl mx-auto mb-10 text-sm leading-relaxed md:text-lg text-muted-foreground"
          >
            Practice realistic mock interviews and review feedback on your answers
            as you prepare for your next interview.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            <a href="/candidate/auth">
              <Button
                size="lg"
                className="group text-sm md:text-base px-8 py-6 font-semibold shadow-(--shadow-glow)"
              >
                Get Started
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      <ProductScreenshotGallery
        eyebrow="Your practice flow"
        title="From your first prompt to useful feedback"
        description="Explore the candidate experience from choosing a session through reviewing your responses."
        screenshots={candidateScreenshots}
      />

      {/* Features Grid */}
      <section className="py-20 border-t border-border/30">
        <div className="container px-6 mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="mb-4 text-3xl font-display md:text-4xl">
              Everything you need to{" "}
              <span className="text-gradient-primary">prepare</span>
            </h2>
            <p className="max-w-xl mx-auto text-sm md:text-base text-muted-foreground">
              A complete toolkit designed to make your interview preparation
              efficient and effective.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 transition-[color,background-color,border-color,box-shadow,transform] duration-300 border group rounded-xl border-border/50 bg-card/50 hover:border-primary/30 hover:bg-card/80"
              >
                <div className="flex items-center justify-center w-10 h-10 mb-4 transition-colors rounded-lg bg-primary/10 group-hover:bg-primary/20">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold font-display">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-t border-border/30">
        <div className="container px-6 mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="mb-4 text-3xl font-display md:text-4xl">
              How it <span className="text-gradient-primary">works</span>
            </h2>
            <p className="max-w-xl mx-auto text-sm md:text-base text-muted-foreground">
              From sign-up to interview-ready in four simple steps.
            </p>
          </motion.div>

          <div className="grid max-w-4xl gap-8 mx-auto md:grid-cols-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="mb-3 text-4xl font-extrabold font-display text-primary/20">
                  {step.num}
                </div>
                <h3 className="mb-2 font-semibold font-display">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border/30">
        <div className="container px-6 mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative p-12 overflow-hidden text-center border rounded-2xl border-primary/20 bg-linear-to-br from-primary/10 to-transparent"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/8 rounded-full blur-[120px] animate-pulse-glow" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-primary-glow/5 rounded-full blur-[100px]" />
          <div className="absolute inset-0 bg-[radial-gradient(hsl(183_100%_32%/0.04)_1px,transparent_1px)] bg-size-[24px_24px]" />
            <div className="relative z-10">
              <Shield className="w-10 h-10 mx-auto mb-4 text-primary" />
              <h2 className="mb-4 text-3xl font-display md:text-4xl">
                Ready to ace your next interview?
              </h2>
              <p className="max-w-lg mx-auto mb-8 text-sm md:text-base text-muted-foreground">
                Practice with role-based questions, then use your session
                feedback to prepare for the next conversation.
              </p>
              <a href="/candidate/auth">
                <Button
                  size="lg"
                  className="group text-sm md:text-base px-8 py-6 font-semibold shadow-(--shadow-glow)"
                >
                  Start Practicing Now
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ForCandidates;
