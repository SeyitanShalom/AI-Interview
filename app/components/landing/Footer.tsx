"use client";
import { Video } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border/40 py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
                <Video className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-lg">InterviewAI</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Candidate practice and structured video interviews for hiring teams.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground font-display">Explore</h4>
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              <li><a href="/candidates" className="text-sm text-muted-foreground transition-colors hover:text-foreground">For Candidates</a></li>
              <li><a href="/companies" className="text-sm text-muted-foreground transition-colors hover:text-foreground">For Companies</a></li>
              <li><a href="/pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Pricing</a></li>
              <li><a href="/trust" className="text-sm text-muted-foreground transition-colors hover:text-foreground">AI &amp; Data</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© 2026 InterviewAI.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
