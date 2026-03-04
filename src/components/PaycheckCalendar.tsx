import { motion } from "framer-motion";
import { format, isSameDay } from "date-fns";
import { getInstallmentTiming, formatCurrency, formatDateShort } from "@/lib/calculations";
import type { InstallmentPlan } from "@/lib/calculations";
import { useState } from "react";

interface Props {
  plan: InstallmentPlan;
}

export default function PaycheckCalendar({ plan }: Props) {
  const [tooltip, setTooltip] = useState<{ index: number; type: string } | null>(null);

  // Build a 6-week timeline from first installment
  const firstDate = plan.installments[0]?.date;
  if (!firstDate) return null;

  const weeks: { weekNum: number; events: Array<{ type: "payday" | "installment"; date: Date; amount: number; timing?: string; index: number }> }[] = [];

  for (let w = 0; w < 6; w++) {
    const weekStart = new Date(firstDate);
    weekStart.setDate(weekStart.getDate() + w * 7 - firstDate.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const events: typeof weeks[0]["events"] = [];

    plan.paydays.forEach((p, i) => {
      if (p >= weekStart && p <= weekEnd) {
        events.push({ type: "payday", date: p, amount: 0, index: i });
      }
    });

    plan.installments.forEach((inst) => {
      if (inst.date >= weekStart && inst.date <= weekEnd) {
        const timing = getInstallmentTiming(inst.date, plan.paydays);
        events.push({ type: "installment", date: inst.date, amount: inst.amount, timing, index: inst.index });
      }
    });

    events.sort((a, b) => a.date.getTime() - b.date.getTime());
    weeks.push({ weekNum: w + 1, events });
  }

  return (
    <div className="card-elevated p-4 overflow-x-auto">
      <h3 className="text-sm font-semibold text-muted-foreground mb-3">📅 Payment Timeline</h3>
      <div className="flex gap-2 min-w-[600px]">
        {weeks.map((week, wi) => (
          <motion.div
            key={wi}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: wi * 0.1, duration: 0.3 }}
            className="flex-1 min-w-[90px] border border-border rounded-lg p-2"
          >
            <div className="text-[10px] font-medium text-muted-foreground mb-2">Week {week.weekNum}</div>
            <div className="space-y-1.5">
              {week.events.length === 0 && (
                <div className="text-[10px] text-muted-foreground/50 italic">No events</div>
              )}
              {week.events.map((event, ei) => (
                <div key={ei} className="relative">
                  <button
                    onClick={() => setTooltip(tooltip?.index === event.index && tooltip?.type === event.type ? null : { index: event.index, type: event.type })}
                    className={`w-full text-left transition-transform hover:scale-105 ${
                      event.type === "payday" ? "pill-payday" : "pill-installment"
                    }`}
                  >
                    <span>{event.type === "payday" ? "💚" : "💜"}</span>
                    <span className="truncate text-[10px]">
                      {event.type === "payday" ? "Payday" : formatCurrency(event.amount)}
                    </span>
                  </button>
                  {event.type === "installment" && event.timing === "great" && (
                    <div className="badge-great mt-0.5">✅ Great timing!</div>
                  )}
                  {event.type === "installment" && event.timing === "tight" && (
                    <div className="badge-tight mt-0.5">⚠️ Tight week</div>
                  )}
                  {tooltip?.index === event.index && tooltip?.type === event.type && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute z-10 top-full left-0 mt-1 bg-foreground text-background text-[10px] rounded-md px-2 py-1 shadow-lg whitespace-nowrap"
                    >
                      {formatDateShort(event.date)} — {event.type === "payday" ? "Payday" : formatCurrency(event.amount)}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
