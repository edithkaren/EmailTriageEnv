import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { BookOpen, Github, Layers, Mail, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { ApiDocs } from "./components/ApiDocs";
import { BaselineChart } from "./components/BaselineChart";
import { Leaderboard } from "./components/Leaderboard";
import { LiveControls } from "./components/LiveControls";
import { TaskCard } from "./components/TaskCard";
import {
  useAllBaselines,
  useEnvironmentMeta,
  useTopScores,
} from "./hooks/useQueries";

const NAV_LINKS = [
  { label: "Docs", href: "#docs" },
  { label: "Tasks", href: "#tasks" },
  { label: "Controls", href: "#controls" },
  { label: "Leaderboard", href: "#leaderboard" },
];

const TASK_CARDS = [
  {
    difficulty: "Easy" as const,
    title: "Classify Email Urgency",
    description:
      "Assign a 5-level urgency label to each email: critical → spam. Full credit for exact match, partial for adjacent.",
    maxSteps: 10,
    baselineScore: 0.84,
    requiredFields: ["urgency"],
  },
  {
    difficulty: "Medium" as const,
    title: "Route & Summarize",
    description:
      "Classify urgency, route to the correct department (8 options), and write a one-sentence summary.",
    maxSteps: 10,
    baselineScore: 0.71,
    requiredFields: ["urgency", "department", "summary"],
  },
  {
    difficulty: "Hard" as const,
    title: "Full Triage Pipeline",
    description:
      "Complete triage: urgency + routing + summary + professional draft reply. All four components are scored.",
    maxSteps: 10,
    baselineScore: 0.58,
    requiredFields: ["urgency", "department", "summary", "reply"],
  },
];

function scrollToSection(href: string) {
  const el = document.querySelector(href);
  el?.scrollIntoView({ behavior: "smooth" });
}

function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[oklch(0.26_0.04_243)] bg-[oklch(0.138_0.025_243/0.92)] backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[oklch(0.62_0.14_265/0.2)] border border-[oklch(0.62_0.14_265/0.4)] flex items-center justify-center">
            <Mail className="h-4 w-4 text-[oklch(0.62_0.14_265)]" />
          </div>
          <span className="font-heading text-base font-bold text-foreground tracking-tight">
            EmailTriageEnv
          </span>
        </div>

        {/* Center nav */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => scrollToSection(link.href)}
              data-ocid="nav.link"
              className="relative px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
            >
              {link.label}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-0 rounded-full bg-[oklch(0.62_0.14_265)] transition-all duration-200 group-hover:w-4" />
            </button>
          ))}
        </nav>

        {/* Right badge */}
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="border-[oklch(0.62_0.14_265/0.4)] text-[oklch(0.62_0.14_265)] bg-[oklch(0.62_0.14_265/0.08)] text-xs font-mono"
          >
            OpenEnv v1.0.0
          </Badge>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden py-32 px-6">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-[oklch(0.62_0.14_265/0.06)] blur-[120px]" />
        <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-[oklch(0.55_0.12_285/0.04)] blur-[80px]" />
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-center gap-2 mb-8"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[oklch(0.62_0.14_265/0.3)] bg-[oklch(0.62_0.14_265/0.08)] px-4 py-1.5 text-xs font-semibold text-[oklch(0.62_0.14_265)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[oklch(0.62_0.14_265)] animate-pulse" />
            OpenEnv Compliant · MIT License
          </span>
        </motion.div>

        {/* H1 */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] tracking-tight mb-6"
        >
          Email Triage{" "}
          <span className="text-[oklch(0.62_0.14_265)]">Environment</span>
          <br />
          for AI Agents
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10"
        >
          A real-world OpenEnv-compliant inbox simulation. Train agents to
          classify urgency, route emails, summarize content, and compose
          replies.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex items-center justify-center gap-4 mb-14"
        >
          <Button
            onClick={() => scrollToSection("#docs")}
            className="bg-[oklch(0.912_0.01_248)] hover:bg-[oklch(0.85_0.01_248)] text-[oklch(0.138_0.025_243)] font-semibold px-6 py-2.5 h-auto"
            data-ocid="hero.primary_button"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Explore API Docs
          </Button>
          <Button
            onClick={() => scrollToSection("#controls")}
            variant="outline"
            className="border-[oklch(0.26_0.04_243)] text-foreground hover:bg-secondary hover:border-[oklch(0.35_0.06_243)] px-6 py-2.5 h-auto"
            data-ocid="hero.secondary_button"
          >
            <Terminal className="h-4 w-4 mr-2" />
            Try Live Demo
          </Button>
        </motion.div>

        {/* Stat row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-8"
        >
          {[
            { label: "10 emails", desc: "per episode" },
            { label: "3 tasks", desc: "easy → hard" },
            { label: "Partial credit", desc: "reward signals" },
            { label: "HF Spaces", desc: "ready to deploy" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-sm font-semibold text-foreground">
                {stat.label}
              </div>
              <div className="text-xs text-muted-foreground">{stat.desc}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function TasksSection() {
  return (
    <section id="tasks" className="py-24 px-6 bg-[oklch(0.11_0.02_243/0.5)]">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-3">
            <Layers className="h-5 w-5 text-[oklch(0.62_0.14_265)]" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)]">
              Benchmark Tasks
            </span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Available Tasks
          </h2>
          <p className="text-muted-foreground max-w-2xl">
            Three progressive tasks from easy to hard. Each has a programmatic
            grader with clear success criteria and partial credit scoring.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TASK_CARDS.map((card, i) => (
            <TaskCard
              key={card.title}
              {...card}
              index={i}
              onViewDetails={() => scrollToSection("#docs")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="border-t border-[oklch(0.26_0.04_243)] bg-[oklch(0.11_0.02_243)] py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[oklch(0.62_0.14_265/0.15)] border border-[oklch(0.62_0.14_265/0.3)] flex items-center justify-center">
              <Mail className="h-3.5 w-3.5 text-[oklch(0.62_0.14_265)]" />
            </div>
            <span className="font-heading text-sm font-bold text-foreground">
              EmailTriageEnv
            </span>
            <span className="text-xs font-mono text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
              v1.0.0
            </span>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => scrollToSection(link.href)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </button>
            ))}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4" />
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground">
            © {year}.{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Built with ♥ using caffeine.ai
            </a>
          </p>
        </div>

        {/* Sub footer */}
        <div className="mt-8 pt-6 border-t border-[oklch(0.26_0.04_243)] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            EmailTriageEnv v1.0.0 · OpenEnv compliant · MIT License
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground">
              openenv validate ✓
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[oklch(0.72_0.155_148)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[oklch(0.72_0.155_148)]" />
              Deployed on Hugging Face Spaces
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const { data: meta } = useEnvironmentMeta();
  const { data: baselines, isLoading: baselinesLoading } = useAllBaselines();
  const { data: topScores, isLoading: scoresLoading } =
    useTopScores("full_triage");

  // meta used to indicate environment readiness - log for debugging
  if (meta) {
    console.debug("[EmailTriageEnv] meta loaded:", meta.name, meta.version);
  }

  return (
    <div className="min-h-screen">
      <Toaster />
      <Header />
      <main>
        <Hero />
        <TasksSection />
        <ApiDocs />
        <LiveControls />
        <BaselineChart baselines={baselines} isLoading={baselinesLoading} />
        <Leaderboard entries={topScores} isLoading={scoresLoading} />
      </main>
      <Footer />
    </div>
  );
}
