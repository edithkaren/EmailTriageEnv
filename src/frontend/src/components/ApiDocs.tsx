import { Check, Copy, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface Endpoint {
  id: string;
  method: string;
  path: string;
  description: string;
  request: string;
  response: string;
}

const endpoints: Endpoint[] = [
  {
    id: "reset",
    method: "POST",
    path: "/reset",
    description: "Initialize a new episode for the given task.",
    request: `POST /reset
Content-Type: application/json

{
  "task_id": "classify_urgency"
}`,
    response: `{
  "email_id": "email_003",
  "subject": "URGENT: Server outage affecting prod",
  "body": "Our production servers are down. Customers\n  are reporting 500 errors. Need immediate\n  attention from on-call engineer.",
  "sender": "sre-alerts@company.com",
  "timestamp": "2024-01-15T09:23:41Z",
  "step": 0,
  "max_steps": 10
}`,
  },
  {
    id: "step",
    method: "POST",
    path: "/step",
    description:
      "Submit an action and receive the next observation, reward, and done flag.",
    request: `POST /step
Content-Type: application/json

{
  "task_id": "classify_urgency",
  "action": {
    "urgency": "critical"
  }
}`,
    response: `{
  "observation": {
    "email_id": "email_007",
    "subject": "Weekly newsletter - unsubscribe link",
    "body": "Check out this week's top stories...",
    "sender": "newsletter@example.com",
    "step": 1,
    "max_steps": 10
  },
  "reward": {
    "urgency_score": 1.0,
    "total": 1.0
  },
  "done": false,
  "info": {
    "correct_urgency": "critical",
    "explanation": "Exact match — full credit"
  }
}`,
  },
  {
    id: "state",
    method: "GET",
    path: "/state",
    description:
      "Inspect the current episode state without advancing the environment.",
    request: `GET /state?task_id=classify_urgency
`,
    response: `{
  "task_id": "classify_urgency",
  "step": 3,
  "max_steps": 10,
  "done": false,
  "cumulative_reward": 2.67,
  "emails_remaining": 7,
  "history": [
    {"email_id": "email_003", "action": {"urgency": "critical"}, "reward": 1.0},
    {"email_id": "email_007", "action": {"urgency": "low"}, "reward": 0.5},
    {"email_id": "email_012", "action": {"urgency": "spam"}, "reward": 1.0}
  ]
}`,
  },
  {
    id: "tasks",
    method: "GET",
    path: "/tasks",
    description: "List all available tasks with metadata and scoring rubrics.",
    request: `GET /tasks
`,
    response: `[
  {
    "id": "classify_urgency",
    "name": "Classify Email Urgency",
    "difficulty": "easy",
    "max_steps": 10,
    "action_space": {"urgency": ["critical", "high", "medium", "low", "spam"]}
  },
  {
    "id": "route_and_summarize",
    "name": "Route & Summarize",
    "difficulty": "medium",
    "max_steps": 10,
    "action_space": {
      "urgency": ["critical", "high", "medium", "low", "spam"],
      "department": ["engineering", "sales", "support", ...],
      "summary": "string (max 200 chars)"
    }
  },
  {
    "id": "full_triage",
    "name": "Full Triage Pipeline",
    "difficulty": "hard",
    "max_steps": 10,
    "action_space": {
      "urgency": "...", "department": "...",
      "summary": "string", "reply": "string"
    }
  }
]`,
  },
];

const pythonExample = `from email_triage_env import EmailTriageEnv, Action

# Initialize with a specific task
env = EmailTriageEnv(task_id="classify_urgency")

# Reset to get the first observation
obs = env.reset()
print(f"Email: {obs.subject}")

# Step with an action
result = env.step(Action(urgency="high"))
print(f"Reward: {result.reward.total}")
print(f"Done: {result.done}")

# Run a full episode
obs = env.reset()
while not result.done:
    action = Action(urgency="medium")  # replace with agent
    result = env.step(action)

print(f"Final score: {env.state().cumulative_reward / 10:.2f}")`;

function CodeBlock({
  code,
  language = "json",
}: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-lg overflow-hidden border border-[oklch(0.26_0.04_243)] bg-[oklch(0.11_0.02_243)]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[oklch(0.26_0.04_243)] bg-[oklch(0.13_0.025_243)]">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[oklch(0.72_0.155_148)]" />
              <span className="text-[oklch(0.72_0.155_148)]">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-[oklch(0.82_0.02_248)] leading-relaxed overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function ApiDocs() {
  const [activeEndpoint, setActiveEndpoint] = useState("reset");
  const current =
    endpoints.find((e) => e.id === activeEndpoint) ?? endpoints[0];

  const methodColor: Record<string, string> = {
    POST: "text-[oklch(0.75_0.14_65)] bg-[oklch(0.75_0.14_65/0.12)] border-[oklch(0.75_0.14_65/0.3)]",
    GET: "text-[oklch(0.72_0.155_148)] bg-[oklch(0.72_0.155_148/0.12)] border-[oklch(0.72_0.155_148/0.3)]",
  };

  return (
    <section id="docs" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <Terminal className="h-5 w-5 text-[oklch(0.62_0.14_265)]" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)]">
              API Reference
            </span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            OpenEnv Interface
          </h2>
          <p className="text-muted-foreground max-w-2xl mb-12">
            The EmailTriageEnv implements the full OpenEnv spec. Use the HTTP
            API or Python SDK to integrate agents.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Endpoint list */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-2"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              Endpoints
            </p>
            {endpoints.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => setActiveEndpoint(ep.id)}
                data-ocid="docs.tab"
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition-all duration-200 border ${
                  activeEndpoint === ep.id
                    ? "bg-[oklch(0.62_0.14_265/0.12)] border-[oklch(0.62_0.14_265/0.4)] text-foreground"
                    : "bg-card border-border text-muted-foreground hover:bg-secondary hover:text-foreground hover:border-[oklch(0.35_0.06_243)]"
                }`}
              >
                <span
                  className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded border ${
                    methodColor[ep.method] ?? ""
                  }`}
                >
                  {ep.method}
                </span>
                <span className="font-mono font-medium">{ep.path}</span>
              </button>
            ))}

            {/* Python SDK tab */}
            <button
              type="button"
              onClick={() => setActiveEndpoint("python")}
              data-ocid="docs.tab"
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition-all duration-200 border mt-2 ${
                activeEndpoint === "python"
                  ? "bg-[oklch(0.62_0.14_265/0.12)] border-[oklch(0.62_0.14_265/0.4)] text-foreground"
                  : "bg-card border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded border text-[oklch(0.62_0.14_265)] bg-[oklch(0.62_0.14_265/0.12)] border-[oklch(0.62_0.14_265/0.3)]">
                PY
              </span>
              <span className="font-mono font-medium">Python SDK</span>
            </button>
          </motion.div>

          {/* Code panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2 flex flex-col gap-4"
          >
            {activeEndpoint === "python" ? (
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-semibold text-foreground mb-1">
                  Python SDK
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  Install:{" "}
                  <code className="font-mono text-[oklch(0.62_0.14_265)]">
                    pip install email-triage-env
                  </code>
                </p>
                <CodeBlock code={pythonExample} language="python" />
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start gap-3 mb-4">
                  <span
                    className={`text-xs font-mono font-bold px-2 py-1 rounded border ${methodColor[current.method] ?? ""}`}
                  >
                    {current.method}
                  </span>
                  <div>
                    <code className="text-sm font-mono text-foreground">
                      {current.path}
                    </code>
                    <p className="text-xs text-muted-foreground mt-1">
                      {current.description}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                      Request
                    </p>
                    <CodeBlock code={current.request} language="http" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                      Response
                    </p>
                    <CodeBlock code={current.response} language="json" />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
