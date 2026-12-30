"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/app/components/ui/button";
import {
  ArrowRight,
  Building2,
  Users,
  ClipboardList,
  BarChart3,
  Link2,
  Video,
} from "lucide-react";
// import Navbar from "@/app/components/landing/Navbar";
import Footer from "@/app/components/landing/Footer";
import AmbientBackground from "@/app/components/landing/AmbientBackground";
import ProductScreenshotGallery, {
  type ProductScreenshot,
} from "@/app/components/landing/ProductScreenshotGallery";

const companyScreenshots: ProductScreenshot[] = [
  {
    title: "Set up a role",
    description: "Choose an interview kit and add the details candidates need.",
    src: "/Role%20Setup.png",
    alt: "Company dashboard role setup form with an interview kit selected",
    width: 1731,
    height: 872,
  },
  {
    title: "Track applicants",
    description: "Keep applications and their interview links together by opening.",
    src: "/company-applicants-preview.png",
    alt: "Applicants dashboard with identifying candidate details replaced by sample data",
    width: 1738,
    height: 790,
  },
  {
    title: "Bring in your team",
    description: "Invite coworkers and manage access from the company workspace.",
    src: "/company-team-preview.png",
    alt: "Team invite and member management screen with private codes and IDs hidden",
    width: 1723,
    height: 868,
  },
];

const features = [
  {
    icon: ClipboardList,
    title: "Structured Interview Kits",
    desc: "Use the same role-specific questions across candidates, then review each response with your hiring team.",
  },
  {
    icon: Link2,
    title: "Shareable Role Links",
    desc: "Publish an opening and share its application link with candidates.",
  },
  {
    icon: Users,
    title: "Company Team Access",
    desc: "Invite team members to your company workspace with role-based access.",
  },
  {
    icon: BarChart3,
    title: "Interview Analytics",
    desc: "Track completed and pending interviews, score trends, and activity by role.",
  },
  {
    icon: Video,
    title: "Recording Review",
    desc: "Watch candidate responses and review AI-assisted feedback on content and clarity.",
  },
  {
    icon: ClipboardList,
    title: "Candidate Applications",
    desc: "Collect candidate contact details and optional notes through a role-specific application page.",
  },
];

const steps = [
  {
    num: "01",
    title: "Set up your workspace",
    desc: "Create a company account and invite your hiring team.",
  },
  {
    num: "02",
    title: "Create an interview kit",
    desc: "Add the questions candidates should answer for a role.",
  },
  {
    num: "03",
    title: "Open a role",
    desc: "Connect the kit to an opening and share its application link.",
  },
  {
    num: "04",
    title: "Review responses",
    desc: "Watch submitted recordings and read AI-assisted answer feedback.",
  },
];

const ForCompanies = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* <Navbar /> */}

      {/* Hero */}
      <section className="relative isolate overflow-hidden pb-20 pt-32">
        <AmbientBackground variant="hero" />
        <div className="pointer-events-none absolute left-1/2 top-20 h-125 w-125 -translate-x-1/2 rounded-full bg-primary/7 blur-[120px]" />

        <div className="container relative z-10 px-6 mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 mb-6"
          >
          <div className="w-12 h-[.8px] md:h-px bg-primary"></div>
            
            <Building2 className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              For Companies
            </span>
          <div className="w-12 h-[.8px] md:h-px bg-primary"></div>

          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-6 font-display text-5xl tracking-tight leading-[1.08] md:text-6xl lg:text-7xl"
          >
            Structured interviews,
            <br />
            <span className="text-transparent text-gradient-primary bg-clip-text">
              on your schedule
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl mx-auto mb-10 text-sm leading-relaxed md:text-lg text-muted-foreground"
          >
            Create role-based question sets, share application links, and review
            asynchronous candidate recordings with AI-assisted feedback.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            <a href="/company/auth">
              <Button
                size="lg"
                className="group text-sm md:text-base px-8 py-6 font-semibold shadow-[var(--shadow-glow)]"
              >
                Get Started for Your Team
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Company workspace preview */}
      <section className="relative isolate overflow-hidden border-y border-border/30 py-16 md:py-20">
        <AmbientBackground variant="subtle" />
        <div className="container relative z-10 mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-8 max-w-2xl text-center md:mb-10"
          >
            <p className="mb-3 text-sm font-medium tracking-[0.18em] text-primary">
              Inside the workspace
            </p>
            <h2 className="mb-4 text-3xl font-display leading-[1.15] md:text-4xl">
              A clear view of your interview kits
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              Organize role-specific questions and share each kit with your hiring team.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl border border-primary/20 bg-card/70 p-2 shadow-[0_24px_90px_-36px_hsl(var(--primary)/0.28)] md:rounded-3xl md:p-3"
          >
            <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5 md:rounded-3xl" />
            <Image
              src="/Screenshot%202026-12-28%20181023.png"
              alt="InterviewAI company dashboard showing role-specific interview kits and questions"
              width={1737}
              height={877}
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1152px"
              className="h-auto w-full rounded-xl md:rounded-2xl"
            />
          </motion.div>
        </div>
      </section>

      <ProductScreenshotGallery
        eyebrow="The hiring workflow"
        title="From role setup to team access"
        description="See the tools hiring teams use to open a role, connect an interview kit, and manage applications."
        screenshots={companyScreenshots}
      />

      {/* Features Grid */}
      <section className="relative isolate overflow-hidden border-y border-border/30 bg-secondary/10 py-20">
        <AmbientBackground variant="section" />
        <div className="container relative z-10 px-6 mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="mb-4 text-3xl font-display leading-[1.15] md:text-4xl">
              Built for <span className="text-gradient-primary">hiring teams</span>
            </h2>
            <p className="max-w-xl mx-auto text-sm md:text-base text-muted-foreground">
              Everything your team needs to run a modern, structured interview
              process.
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
      <section className="relative isolate overflow-hidden border-b border-border/30 py-20">
        <AmbientBackground variant="subtle" />
        <div className="container relative z-10 px-6 mx-auto">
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
              A clear path from role setup to candidate response review.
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
              <Building2 className="w-10 h-10 mx-auto mb-4 text-primary" />
              <h2 className="mb-4 text-3xl font-display md:text-4xl">
                Ready to try the workflow?
              </h2>
              <p className="max-w-lg mx-auto mb-8 text-sm md:text-base text-muted-foreground">
                Create a company workspace, add an interview kit, and share your
                first role with candidates.
              </p>
              <a href="/company/auth">
                <Button
                  size="lg"
                  className="group text-base px-8 py-6 font-semibold shadow-(--shadow-glow)"
                >
                  Set Up a Company Workspace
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

export default ForCompanies;
