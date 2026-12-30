"use client";

import { motion } from "framer-motion";
import { ArrowRight, Building2, UserRound } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import Footer from "@/app/components/landing/Footer";

const options = [
  {
    title: "Candidate practice",
    description:
      "Practice role-based interview questions, record your answers, and revisit session feedback and history.",
    href: "/candidate/auth",
    cta: "Start candidate practice",
    icon: UserRound,
  },
  {
    title: "Company interviews",
    description:
      "Create interview kits and openings, share application links, and review candidate video responses.",
    href: "/company/auth",
    cta: "Set up a company workspace",
    icon: Building2,
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden px-6 pb-16 pt-32 md:pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(183_100%_32%/0.08)_0%,transparent_60%)]" />
        <div className="container relative z-10 mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="mb-5 inline-flex rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              Pricing
            </span>
            <h1 className="mb-5 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
              Explore the{" "}
              <span className="text-gradient-primary">right workflow</span>{" "}
              for you
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
              Plans and billing details are not published yet. You can explore
              the candidate and company workflows below.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {options.map(({ title, description, href, cta, icon: Icon }, index) => (
              <motion.section
                key={title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="flex flex-col rounded-2xl border border-border/50 bg-card/60 p-6 sm:p-8"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h2 className="mb-2 font-display text-xl font-bold">{title}</h2>
                <p className="mb-8 flex-1 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
                <Button asChild className="w-full justify-between gap-3" variant="outline">
                  <a href={href}>
                    {cta}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              </motion.section>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
