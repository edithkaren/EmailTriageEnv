import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, Eye, Play, RotateCcw, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

type Urgency = "critical" | "high" | "medium" | "low" | "spam";
type Department =
  | "engineering"
  | "sales"
  | "support"
  | "billing"
  | "hr"
  | "marketing"
  | "legal"
  | "ops";

interface EpisodeState {
  step: number;
  maxSteps: number;
  cumulativeReward: number;
  emailsRemaining: number;
  done: boolean;
  currentEmail: {
    id: string;
    subject: string;
    sender: string;
    preview: string;
  };
}

const MOCK_EMAILS = [
  {
    id: "email_001",
    subject: "URGENT: Production DB down — all writes failing",
    sender: "sre@company.com",
    preview:
      "Our primary database replica has stopped replicating. Write traffic is being dropped silently. Need immediate escalation to the on-call DBA.",
    correctUrgency: "critical",
    correctDept: "engineering",
  },
  {
    id: "email_002",
    subject: "Q4 Sales forecast — board presentation tomorrow",
    sender: "cfo@company.com",
    preview:
      "Attached is the revised Q4 forecast. Please review the assumptions in section 3 before the board call at 9am tomorrow.",
    correctUrgency: "high",
    correctDept: "sales",
  },
  {
    id: "email_003",
    subject: "Your invoice #4821 is ready",
    sender: "billing@vendor.io",
    preview:
      "Your monthly invoice of $2,340 is ready for review. Payment is due in 30 days.",
    correctUrgency: "medium",
    correctDept: "billing",
  },
  {
    id: "email_004",
    subject: "Team lunch Friday — who's in?",
    sender: "alice@company.com",
    preview:
      "Hey all — thinking of doing Thai food on Friday. Reply if you're joining!",
    correctUrgency: "low",
    correctDept: "hr",
  },
  {
    id: "email_005",
    subject: "LIMITED TIME OFFER — 80% off premium plan!",
    sender: "promo@spammy.biz",
    preview:
      "Don't miss this exclusive deal. Click here to claim your discount before it expires!",
    correctUrgency: "spam",
    correctDept: "marketing",
  },
  {
    id: "email_006",
    subject: "Security alert: new login from São Paulo, Brazil",
    sender: "security@company.com",
    preview:
      "We detected a login from an unrecognized location. If this was you, no action is needed.",
    correctUrgency: "high",
    correctDept: "engineering",
  },
  {
    id: "email_007",
    subject: "Contract renewal notice — legal review required",
    sender: "legal-ops@partner.co",
    preview:
      "The master service agreement expires on March 15. Legal team needs 2 weeks for review.",
    correctUrgency: "high",
    correctDept: "legal",
  },
  {
    id: "email_008",
    subject: "PTO request: March 20–24",
    sender: "bob@company.com",
    preview:
      "Requesting approval for PTO March 20–24. All tasks are covered by the team.",
    correctUrgency: "low",
    correctDept: "hr",
  },
  {
    id: "email_009",
    subject: "Customer complaint — order #38821 not delivered",
    sender: "jane.doe@customer.com",
    preview:
      "I placed an order 2 weeks ago and still haven't received it. Very disappointed.",
    correctUrgency: "high",
    correctDept: "support",
  },
  {
    id: "email_010",
    subject: "Monthly metrics report — January 2024",
    sender: "analytics@company.com",
    preview:
      "Attached is the January metrics report. Key highlights: DAU up 12%, revenue up 8% MoM.",
    correctUrgency: "medium",
    correctDept: "sales",
  },
];

function buildInitialState(emailIndex = 0): EpisodeState {
  const email = MOCK_EMAILS[emailIndex];
  return {
    step: 0,
    maxSteps: 10,
    cumulativeReward: 0,
    emailsRemaining: 10,
    done: false,
    currentEmail: {
      id: email.id,
      subject: email.subject,
      sender: email.sender,
      preview: email.preview,
    },
  };
}

function scoreAction(urgency: Urgency, emailIndex: number): number {
  const email = MOCK_EMAILS[emailIndex];
  const urgencyOrder: Urgency[] = ["critical", "high", "medium", "low", "spam"];
  const correct = email.correctUrgency as Urgency;
  const submitted = urgency;
  const diff = Math.abs(
    urgencyOrder.indexOf(correct) - urgencyOrder.indexOf(submitted),
  );
  if (diff === 0) return 1.0;
  if (diff === 1) return 0.5;
  return 0.0;
}

const STEP_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function LiveControls() {
  const [taskId, setTaskId] = useState("classify_urgency");
  const [episode, setEpisode] = useState<EpisodeState>(buildInitialState(0));
  const [emailIndex, setEmailIndex] = useState(0);
  const [urgency, setUrgency] = useState<Urgency>("medium");
  const [department, setDepartment] = useState<Department>("engineering");
  const [summary, setSummary] = useState("");
  const [output, setOutput] = useState<string>(
    JSON.stringify(
      {
        status: "ready",
        message: "Select a task and click Reset Episode to begin.",
        task_id: "classify_urgency",
      },
      null,
      2,
    ),
  );
  const [showAction, setShowAction] = useState(false);

  const handleReset = () => {
    const newState = buildInitialState(0);
    setEpisode(newState);
    setEmailIndex(0);
    setUrgency("medium");
    setDepartment("engineering");
    setSummary("");
    setOutput(
      JSON.stringify(
        {
          event: "reset",
          task_id: taskId,
          observation: {
            email_id: newState.currentEmail.id,
            subject: newState.currentEmail.subject,
            sender: newState.currentEmail.sender,
            body: newState.currentEmail.preview,
            step: 0,
            max_steps: 10,
          },
        },
        null,
        2,
      ),
    );
  };

  const handleStep = () => {
    if (episode.done) {
      setOutput(
        JSON.stringify(
          { error: "Episode is done. Call reset to start a new episode." },
          null,
          2,
        ),
      );
      return;
    }
    const reward = scoreAction(urgency, emailIndex);
    const nextEmailIndex = emailIndex + 1;
    const nextEmail = MOCK_EMAILS[nextEmailIndex] ?? null;
    const newStep = episode.step + 1;
    const done = newStep >= episode.maxSteps;
    const newCumReward = episode.cumulativeReward + reward;

    const stepResult = {
      event: "step",
      action: {
        urgency,
        ...(taskId !== "classify_urgency" ? { department, summary } : {}),
      },
      reward: {
        urgency_score: reward,
        total: reward,
      },
      done,
      observation:
        nextEmail && !done
          ? {
              email_id: nextEmail.id,
              subject: nextEmail.subject,
              sender: nextEmail.sender,
              body: nextEmail.preview,
              step: newStep,
              max_steps: 10,
            }
          : null,
      info: {
        correct_urgency: MOCK_EMAILS[emailIndex].correctUrgency,
        step: newStep,
        cumulative_reward: Number.parseFloat(newCumReward.toFixed(2)),
      },
    };

    setOutput(JSON.stringify(stepResult, null, 2));
    setEpisode((prev) => ({
      ...prev,
      step: newStep,
      cumulativeReward: newCumReward,
      emailsRemaining: Math.max(0, prev.emailsRemaining - 1),
      done,
      currentEmail:
        nextEmail && !done
          ? {
              id: nextEmail.id,
              subject: nextEmail.subject,
              sender: nextEmail.sender,
              preview: nextEmail.preview,
            }
          : prev.currentEmail,
    }));
    if (nextEmail && !done) setEmailIndex(nextEmailIndex);
  };

  const handleState = () => {
    setOutput(
      JSON.stringify(
        {
          event: "state",
          task_id: taskId,
          step: episode.step,
          max_steps: episode.maxSteps,
          done: episode.done,
          cumulative_reward: Number.parseFloat(
            episode.cumulativeReward.toFixed(2),
          ),
          emails_remaining: episode.emailsRemaining,
          current_email: episode.currentEmail,
        },
        null,
        2,
      ),
    );
  };

  const progressPct = (episode.cumulativeReward / episode.maxSteps) * 100;

  return (
    <section id="controls" className="py-24 px-6 bg-[oklch(0.11_0.02_243/0.5)]">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-3">
            <Zap className="h-5 w-5 text-[oklch(0.62_0.14_265)]" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)]">
              Interactive Demo
            </span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Live Environment Controls
          </h2>
          <p className="text-muted-foreground max-w-2xl">
            Simulate the OpenEnv API in-browser. No backend required — step
            through emails and see how rewards are computed.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Control Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-5"
          >
            {/* Task Selector */}
            <div className="rounded-xl border border-border bg-card p-5">
              <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 block">
                Select Task
              </Label>
              <Select value={taskId} onValueChange={setTaskId}>
                <SelectTrigger
                  data-ocid="controls.select"
                  className="bg-secondary border-border"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="classify_urgency">
                    Classify Email Urgency (Easy)
                  </SelectItem>
                  <SelectItem value="route_and_summarize">
                    Route &amp; Summarize (Medium)
                  </SelectItem>
                  <SelectItem value="full_triage">
                    Full Triage Pipeline (Hard)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Current Email Preview */}
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Current Email
              </p>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  From:{" "}
                  <span className="text-foreground">
                    {episode.currentEmail.sender}
                  </span>
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {episode.currentEmail.subject}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {episode.currentEmail.preview}
                </p>
              </div>
            </div>

            {/* Action Form */}
            <div className="rounded-xl border border-border bg-card p-5">
              <button
                type="button"
                onClick={() => setShowAction(!showAction)}
                className="flex items-center justify-between w-full text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1"
              >
                <span>Action Parameters</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showAction ? "rotate-180" : ""}`}
                />
              </button>
              {showAction && (
                <div className="mt-4 space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">
                      urgency *
                    </Label>
                    <Select
                      value={urgency}
                      onValueChange={(v) => setUrgency(v as Urgency)}
                    >
                      <SelectTrigger
                        data-ocid="controls.select"
                        className="bg-secondary border-border"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(
                          [
                            "critical",
                            "high",
                            "medium",
                            "low",
                            "spam",
                          ] as Urgency[]
                        ).map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {taskId !== "classify_urgency" && (
                    <div>
                      <Label className="text-xs text-muted-foreground mb-2 block">
                        department
                      </Label>
                      <Select
                        value={department}
                        onValueChange={(v) => setDepartment(v as Department)}
                      >
                        <SelectTrigger
                          data-ocid="controls.select"
                          className="bg-secondary border-border"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(
                            [
                              "engineering",
                              "sales",
                              "support",
                              "billing",
                              "hr",
                              "marketing",
                              "legal",
                              "ops",
                            ] as Department[]
                          ).map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {taskId !== "classify_urgency" && (
                    <div>
                      <Label className="text-xs text-muted-foreground mb-2 block">
                        summary
                      </Label>
                      <Textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="One-sentence summary of the email..."
                        className="bg-secondary border-border text-sm resize-none h-20"
                        data-ocid="controls.textarea"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <Button
                onClick={handleReset}
                className="w-full bg-[oklch(0.58_0.19_25)] hover:bg-[oklch(0.52_0.19_25)] text-white font-semibold"
                data-ocid="controls.primary_button"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Episode
              </Button>
              <Button
                onClick={handleStep}
                disabled={episode.done}
                className="w-full bg-[oklch(0.62_0.14_265)] hover:bg-[oklch(0.55_0.14_265)] text-white font-semibold disabled:opacity-40"
                data-ocid="controls.secondary_button"
              >
                <Play className="h-4 w-4 mr-2" />
                Step with Action
              </Button>
              <Button
                onClick={handleState}
                variant="outline"
                className="w-full border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                data-ocid="controls.secondary_button"
              >
                <Eye className="h-4 w-4 mr-2" />
                Inspect State
              </Button>
            </div>

            {/* Output panel */}
            <div className="rounded-xl border border-border bg-[oklch(0.11_0.02_243)] overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2 border-b border-[oklch(0.26_0.04_243)] bg-[oklch(0.13_0.025_243)]">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.58_0.19_25)]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.75_0.14_65)]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.72_0.155_148)]" />
                </div>
                <span className="text-xs font-mono text-muted-foreground">
                  JSON Output
                </span>
              </div>
              <pre
                data-ocid="controls.panel"
                className="p-4 text-xs font-mono text-[oklch(0.82_0.02_248)] leading-relaxed overflow-x-auto max-h-64 overflow-y-auto"
              >
                <code>{output}</code>
              </pre>
            </div>
          </motion.div>

          {/* State Tracker */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col gap-5"
          >
            <div className="rounded-xl border border-border bg-card p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-6">
                Episode State Tracker
              </p>

              {/* Step counter */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">
                    Step Progress
                  </span>
                  <span className="text-sm font-mono font-bold text-foreground">
                    {episode.step} / {episode.maxSteps}
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-[oklch(0.62_0.14_265)] transition-all duration-500"
                    style={{
                      width: `${(episode.step / episode.maxSteps) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cumulative Reward */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">
                    Cumulative Reward
                  </span>
                  <span className="text-sm font-mono font-bold text-[oklch(0.72_0.155_148)]">
                    {episode.cumulativeReward.toFixed(2)} / {episode.maxSteps}
                    .00
                  </span>
                </div>
                <Progress value={progressPct} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  Score:{" "}
                  {episode.maxSteps > 0
                    ? (episode.cumulativeReward / episode.maxSteps).toFixed(2)
                    : "0.00"}
                </p>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="rounded-lg bg-secondary border border-border p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    Emails Remaining
                  </p>
                  <p className="text-2xl font-heading font-bold text-foreground">
                    {episode.emailsRemaining}
                  </p>
                </div>
                <div className="rounded-lg bg-secondary border border-border p-4">
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <div className="mt-1">
                    {episode.done ? (
                      <Badge className="bg-[oklch(0.72_0.155_148/0.15)] text-[oklch(0.72_0.155_148)] border-[oklch(0.72_0.155_148/0.3)] border text-xs">
                        Complete ✓
                      </Badge>
                    ) : (
                      <Badge className="bg-[oklch(0.62_0.14_265/0.15)] text-[oklch(0.62_0.14_265)] border-[oklch(0.62_0.14_265/0.3)] border text-xs">
                        Running
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Step history visualization */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  Step History
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  {STEP_INDICES.map((i) => (
                    <div
                      key={`step-${i}`}
                      className={`h-6 w-6 rounded text-xs font-mono flex items-center justify-center font-bold transition-colors ${
                        i < episode.step
                          ? "bg-[oklch(0.62_0.14_265/0.2)] text-[oklch(0.62_0.14_265)] border border-[oklch(0.62_0.14_265/0.4)]"
                          : i === episode.step && !episode.done
                            ? "bg-[oklch(0.75_0.14_65/0.2)] text-[oklch(0.75_0.14_65)] border border-[oklch(0.75_0.14_65/0.5)] animate-pulse"
                            : "bg-secondary text-muted-foreground border border-border"
                      }`}
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Task description box */}
            <div className="rounded-xl border border-[oklch(0.62_0.14_265/0.3)] bg-[oklch(0.62_0.14_265/0.06)] p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)] mb-3">
                How It Works
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2">
                  <span className="text-[oklch(0.62_0.14_265)] font-bold">
                    1.
                  </span>{" "}
                  Select a task and click{" "}
                  <strong className="text-foreground">Reset Episode</strong>
                </li>
                <li className="flex gap-2">
                  <span className="text-[oklch(0.62_0.14_265)] font-bold">
                    2.
                  </span>{" "}
                  Read the current email in the preview panel
                </li>
                <li className="flex gap-2">
                  <span className="text-[oklch(0.62_0.14_265)] font-bold">
                    3.
                  </span>{" "}
                  Expand{" "}
                  <strong className="text-foreground">Action Parameters</strong>{" "}
                  to set urgency
                </li>
                <li className="flex gap-2">
                  <span className="text-[oklch(0.62_0.14_265)] font-bold">
                    4.
                  </span>{" "}
                  Click{" "}
                  <strong className="text-foreground">Step with Action</strong>{" "}
                  to advance
                </li>
                <li className="flex gap-2">
                  <span className="text-[oklch(0.62_0.14_265)] font-bold">
                    5.
                  </span>{" "}
                  Reward is 1.0 for exact match, 0.5 for ±1 step away
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
