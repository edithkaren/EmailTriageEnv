import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Tag, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

type Difficulty = "Easy" | "Medium" | "Hard";

interface TaskCardProps {
  difficulty: Difficulty;
  title: string;
  description: string;
  maxSteps: number;
  baselineScore: number;
  requiredFields: string[];
  index: number;
  onViewDetails?: () => void;
}

const difficultyConfig: Record<
  Difficulty,
  { color: string; bg: string; border: string; dot: string }
> = {
  Easy: {
    color: "text-[oklch(0.72_0.155_148)]",
    bg: "bg-[oklch(0.72_0.155_148/0.12)]",
    border: "border-[oklch(0.72_0.155_148/0.3)]",
    dot: "bg-[oklch(0.72_0.155_148)]",
  },
  Medium: {
    color: "text-[oklch(0.75_0.14_65)]",
    bg: "bg-[oklch(0.75_0.14_65/0.12)]",
    border: "border-[oklch(0.75_0.14_65/0.3)]",
    dot: "bg-[oklch(0.75_0.14_65)]",
  },
  Hard: {
    color: "text-[oklch(0.58_0.19_25)]",
    bg: "bg-[oklch(0.58_0.19_25/0.12)]",
    border: "border-[oklch(0.58_0.19_25/0.3)]",
    dot: "bg-[oklch(0.58_0.19_25)]",
  },
};

export function TaskCard({
  difficulty,
  title,
  description,
  maxSteps,
  baselineScore,
  requiredFields,
  index,
  onViewDetails,
}: TaskCardProps) {
  const config = difficultyConfig[difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative flex flex-col rounded-xl border bg-card p-6 shadow-card transition-all duration-300 hover:border-[oklch(0.62_0.14_265/0.5)] hover:shadow-glow hover:-translate-y-1"
      style={{
        borderColor: "oklch(0.26 0.04 243)",
      }}
    >
      {/* Difficulty badge top-right */}
      <div className="absolute top-4 right-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border ${
            config.color
          } ${config.bg} ${config.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
          {difficulty}
        </span>
      </div>

      {/* Card content */}
      <div className="flex flex-col gap-4 flex-1">
        <div className="pr-16">
          <h3 className="font-heading text-lg font-semibold text-foreground leading-tight mb-2">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        {/* Metrics */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-[oklch(0.62_0.14_265)]" />
            <span>
              Max steps:{" "}
              <span className="text-foreground font-medium">{maxSteps}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5 text-[oklch(0.62_0.14_265)]" />
            <span>
              Baseline score:{" "}
              <span className="text-foreground font-medium">
                {baselineScore}
              </span>
            </span>
          </div>
        </div>

        {/* Required fields */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Tag className="h-3.5 w-3.5" />
            <span>Required fields:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {requiredFields.map((field) => (
              <span
                key={field}
                className="inline-block rounded-md bg-secondary px-2 py-0.5 text-xs font-mono text-muted-foreground"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="mt-5 pt-4 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between text-[oklch(0.62_0.14_265)] hover:text-[oklch(0.72_0.18_265)] hover:bg-[oklch(0.62_0.14_265/0.1)] transition-colors"
          onClick={onViewDetails}
          data-ocid={`tasks.item.${index + 1}`}
        >
          View Task Details
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
