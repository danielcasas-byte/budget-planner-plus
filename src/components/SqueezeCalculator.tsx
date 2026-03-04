import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/calculations";
import type { SqueezeWeek } from "@/lib/calculations";

interface Props {
  weeks: SqueezeWeek[];
  weeklyBudget: number;
  onBudgetChange: (val: number) => void;
}

export default function SqueezeCalculator({ weeks, weeklyBudget, onBudgetChange }: Props) {
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);
  const maxBuffer = Math.max(...weeks.map((w) => w.buffer), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8 }}
      className="card-elevated p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-muted-foreground">📊 Squeeze Calculator</h3>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground">Budget/wk:</span>
          <input
            type="number"
            value={weeklyBudget}
            onChange={(e) => onBudgetChange(Number(e.target.value) || 0)}
            className="w-20 text-xs font-semibold bg-muted rounded-md px-2 py-1 text-right border-none outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        {weeks.map((week, i) => (
          <div key={i}>
            <button
              onClick={() => setExpandedWeek(expandedWeek === i ? null : i)}
              className={`w-full flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all hover:shadow-sm ${
                week.status === "green" ? "status-green" : week.status === "yellow" ? "status-yellow" : "status-red"
              }`}
            >
              <span className="text-xs font-semibold w-14 flex-shrink-0">{week.label}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[10px]">
                  {week.payday && (
                    <span className="text-success font-medium">💚 Payday</span>
                  )}
                  {week.installment && (
                    <span className="text-primary font-medium">💜 {formatCurrency(week.installment.amount)}</span>
                  )}
                  {!week.payday && !week.installment && (
                    <span className="text-muted-foreground">No events</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs font-bold ${
                  week.status === "green" ? "text-success" : week.status === "yellow" ? "text-warning" : "text-tight"
                }`}>
                  {formatCurrency(week.buffer)}
                </span>
                <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(0, (week.buffer / maxBuffer) * 100)}%` }}
                    transition={{ delay: 0.8 + i * 0.1, duration: 0.4 }}
                    className={`h-full rounded-full ${
                      week.status === "green" ? "bg-success" : week.status === "yellow" ? "bg-warning" : "bg-tight"
                    }`}
                  />
                </div>
              </div>
            </button>
            <AnimatePresence>
              {expandedWeek === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 py-2 text-[10px] text-muted-foreground space-y-0.5">
                    <div>Week: {format(week.weekStart, "MMM d")} – {format(week.weekEnd, "MMM d")}</div>
                    {week.payday && <div>Payday: {format(week.payday, "EEE, MMM d")}</div>}
                    {week.installment && <div>Installment: {formatCurrency(week.installment.amount)} on {format(week.installment.date, "EEE, MMM d")}</div>}
                    <div>Budget: {formatCurrency(weeklyBudget)} → Remaining: {formatCurrency(week.buffer)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-muted-foreground mt-3 italic">
        Based on your estimated weekly budget
      </p>
    </motion.div>
  );
}
