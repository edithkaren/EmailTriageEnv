import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { LeaderboardEntry } from "../backend";

const MOCK_ENTRIES = [
  {
    rank: 1,
    agentName: "GPT-4o",
    taskName: "full_triage",
    score: 0.89,
    model: "gpt-4o",
    date: "Jan 15, 2024",
  },
  {
    rank: 2,
    agentName: "gpt-4o-mini",
    taskName: "route_and_summarize",
    score: 0.71,
    model: "gpt-4o-mini",
    date: "Jan 15, 2024",
  },
  {
    rank: 3,
    agentName: "Claude-3-Haiku",
    taskName: "classify_urgency",
    score: 0.84,
    model: "claude-3-haiku",
    date: "Jan 14, 2024",
  },
  {
    rank: 4,
    agentName: "Baseline Agent",
    taskName: "full_triage",
    score: 0.58,
    model: "gpt-4o-mini",
    date: "Jan 13, 2024",
  },
  {
    rank: 5,
    agentName: "Random Policy",
    taskName: "classify_urgency",
    score: 0.2,
    model: "random",
    date: "Jan 12, 2024",
  },
];

const TASK_LABELS: Record<string, string> = {
  classify_urgency: "Classify Urgency",
  route_and_summarize: "Route & Summarize",
  full_triage: "Full Triage",
};

const RANK_STYLES: Record<number, string> = {
  1: "text-[oklch(0.85_0.13_85)] font-bold",
  2: "text-[oklch(0.75_0.04_248)] font-semibold",
  3: "text-[oklch(0.68_0.1_50)] font-semibold",
};

const RANK_ICONS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

function scoreColor(score: number): string {
  if (score >= 0.8) return "text-[oklch(0.72_0.155_148)]";
  if (score >= 0.6) return "text-[oklch(0.75_0.14_65)]";
  return "text-[oklch(0.58_0.19_25)]";
}

interface LeaderboardProps {
  entries?: LeaderboardEntry[];
  isLoading?: boolean;
}

export function Leaderboard({ entries, isLoading }: LeaderboardProps) {
  const rows =
    entries && entries.length > 0
      ? entries.map((e, i) => ({
          rank: i + 1,
          agentName: e.agentName,
          taskName: e.taskName,
          score: e.score,
          model: "—",
          date: new Date(Number(e.timestamp) / 1_000_000).toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
              year: "numeric",
            },
          ),
        }))
      : MOCK_ENTRIES;

  return (
    <section
      id="leaderboard"
      className="py-24 px-6 bg-[oklch(0.11_0.02_243/0.5)]"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="h-5 w-5 text-[oklch(0.62_0.14_265)]" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)]">
              Rankings
            </span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Leaderboard
          </h2>
          <p className="text-muted-foreground max-w-2xl">
            Top performing agents across all tasks. Submit your score using the
            baseline script.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl border border-border bg-card overflow-hidden shadow-card"
        >
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <Skeleton key={i} className="h-12 w-full rounded" />
              ))}
            </div>
          ) : (
            <Table data-ocid="leaderboard.table">
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground w-16">
                    Rank
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Agent Name
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Task
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground text-right">
                    Score
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Model
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Date
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow
                    // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered list
                    key={i}
                    data-ocid={`leaderboard.row.${i + 1}`}
                    className="border-border hover:bg-secondary/50 transition-colors"
                  >
                    <TableCell className="font-mono">
                      <span
                        className={
                          RANK_STYLES[row.rank] ?? "text-muted-foreground"
                        }
                      >
                        {RANK_ICONS[row.rank] ?? `#${row.rank}`}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {row.agentName}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {TASK_LABELS[row.taskName] ?? row.taskName}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={`font-mono font-bold ${scoreColor(row.score)}`}
                      >
                        {row.score.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs font-mono text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                        {row.model}
                      </code>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {row.date}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </motion.div>
      </div>
    </section>
  );
}
