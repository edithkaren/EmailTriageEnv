import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2 } from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BaselineRun } from "../backend";

const MOCK_BASELINES: BaselineRun[] = [
  {
    taskName: "classify_urgency",
    score: 0.84,
    modelName: "gpt-4o-mini",
    timestamp: BigInt(0),
  },
  {
    taskName: "route_and_summarize",
    score: 0.71,
    modelName: "gpt-4o-mini",
    timestamp: BigInt(0),
  },
  {
    taskName: "full_triage",
    score: 0.58,
    modelName: "gpt-4o-mini",
    timestamp: BigInt(0),
  },
];

const TASK_LABELS: Record<string, string> = {
  classify_urgency: "Classify Urgency",
  route_and_summarize: "Route & Summarize",
  full_triage: "Full Triage",
};

const BAR_COLORS = [
  "oklch(0.62 0.14 265)",
  "oklch(0.55 0.13 265)",
  "oklch(0.48 0.12 265)",
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: { taskName: string; modelName: string };
  }>;
  label?: string;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-lg border border-[oklch(0.26_0.04_243)] bg-[oklch(0.165_0.032_243)] p-3 shadow-card text-xs">
      <p className="font-semibold text-foreground mb-1">
        {d.payload.taskName.replace(/_/g, " ")}
      </p>
      <p className="text-muted-foreground">
        Score:{" "}
        <span className="text-[oklch(0.62_0.14_265)] font-bold">
          {d.value.toFixed(2)}
        </span>
      </p>
      <p className="text-muted-foreground">Model: {d.payload.modelName}</p>
    </div>
  );
}

interface BaselineChartProps {
  baselines?: BaselineRun[];
  isLoading?: boolean;
}

export function BaselineChart({ baselines, isLoading }: BaselineChartProps) {
  const data = (
    baselines && baselines.length > 0 ? baselines : MOCK_BASELINES
  ).map((b) => ({
    ...b,
    label: TASK_LABELS[b.taskName] ?? b.taskName,
    scoreDisplay: Number.parseFloat(b.score.toFixed(2)),
  }));

  return (
    <section id="baselines" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-3">
            <BarChart2 className="h-5 w-5 text-[oklch(0.62_0.14_265)]" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[oklch(0.62_0.14_265)]">
              Performance
            </span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Baseline Scores
          </h2>
          <p className="text-muted-foreground max-w-2xl">
            GPT-4o-mini baseline agent performance across all three tasks.
            Scores range 0.0–1.0 with partial credit.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-6 shadow-card"
        >
          {isLoading ? (
            <div className="flex gap-4 h-64 items-end">
              <Skeleton className="h-48 w-1/3 rounded" />
              <Skeleton className="h-36 w-1/3 rounded" />
              <Skeleton className="h-28 w-1/3 rounded" />
            </div>
          ) : (
            <>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data}
                    margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
                    barSize={64}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.26 0.04 243)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="taskName"
                      tickFormatter={(v) => TASK_LABELS[v] ?? v}
                      tick={{
                        fill: "oklch(0.68 0.025 248)",
                        fontSize: 12,
                        fontFamily: "GeistMono, monospace",
                      }}
                      axisLine={{ stroke: "oklch(0.26 0.04 243)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickFormatter={(v: number) => v.toFixed(1)}
                      tick={{
                        fill: "oklch(0.68 0.025 248)",
                        fontSize: 11,
                        fontFamily: "GeistMono, monospace",
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "oklch(0.62 0.14 265 / 0.06)" }}
                    />
                    <ReferenceLine
                      y={1}
                      stroke="oklch(0.26 0.04 243)"
                      strokeDasharray="4 4"
                    />
                    <Bar dataKey="scoreDisplay" radius={[6, 6, 0, 0]}>
                      {data.map((entry, i) => (
                        <Cell
                          key={entry.taskName}
                          fill={BAR_COLORS[i % BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Score breakdown */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                {data.map((d, i) => (
                  <div key={d.taskName} className="text-center">
                    <div
                      className="text-2xl font-heading font-bold mb-1"
                      style={{ color: BAR_COLORS[i % BAR_COLORS.length] }}
                    >
                      {d.scoreDisplay.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {d.taskName.replace(/_/g, " ")}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
