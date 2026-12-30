"use client";
import { motion } from "framer-motion";
import AmbientBackground from "@/app/components/landing/AmbientBackground";

const steps = [
  {
    number: "01",
    title: "Create an interview kit",
    desc: "Add a role and the questions candidates should answer.",
  },
  {
    number: "02",
    title: "Open a role",
    desc: "Connect the kit to an opening and share its application link.",
  },
  {
    number: "03",
    title: "Collect video responses",
    desc: "Candidates complete the interview on their own schedule.",
  },
  {
    number: "04",
    title: "Review each response",
    desc: "Watch recordings, read AI-assisted feedback, and check session analytics.",
  },
];

const HowItWorks = () => {
  return (
    <section className="relative isolate overflow-hidden border-y border-border/30 bg-secondary/10 py-28">
      <AmbientBackground variant="subtle" />
      <div className="container relative z-10 px-6 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="block mb-3 text-xs font-semibold tracking-widest uppercase text-primary">
            For Hiring Teams
          </span>
          <h2 className="mb-4 text-4xl font-display md:text-5xl">
            From role setup to <span className="text-gradient-primary">review</span>
          </h2>
          <p className="max-w-xl mx-auto md:text-lg text-muted-foreground">
            Run an asynchronous interview flow with the tools already in your workspace.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="flex items-center gap-3 py-8 transition-colors border-b group border-border/40 last:border-0 hover:border-primary/20"
            >
              {/* <div className="flex items-center justify-center transition-colors shrink-0 w-14 h-14 rounded-2xl bg-primary/5 glow-border group-hover:bg-primary/10">
                <span className="text-lg font-extrabold font-display text-primary">
                  {step.number}
                </span>
              </div> */}
              <span aria-hidden="true" className="text-6xl font-medium transition-colors duration-300 text-primary/20 group-hover:text-primary">
                {step.number}
              </span>
              <div className="">
                <h3 className="mb-1 text-lg font-bold transition-colors duration-300 font-display group-hover:text-primary">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
