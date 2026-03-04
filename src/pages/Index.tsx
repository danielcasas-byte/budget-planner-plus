import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, ShoppingBag } from "lucide-react";
import type { PayFrequency, PurchaseData } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const frequencies: { value: PayFrequency; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Bi-weekly" },
  { value: "semimonthly", label: "Semi-monthly" },
  { value: "monthly", label: "Monthly" },
];

const demoScenarios = [
  {
    itemName: "AirPods Pro",
    amount: 179.99,
    frequency: "biweekly" as PayFrequency,
    lastPaydate: new Date(2026, 2, 7), // March 7 2026
    weeklyBudget: 400,
  },
  {
    itemName: "Samsung Galaxy Tablet",
    amount: 349.0,
    frequency: "weekly" as PayFrequency,
    lastPaydate: new Date(2026, 2, 6), // March 6 2026
    weeklyBudget: 400,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [data, setData] = useState<PurchaseData>(demoScenarios[0]);
  const [showCalendar, setShowCalendar] = useState(false);

  const installmentAmount = Math.ceil((data.amount / 4) * 100) / 100;

  const handleSubmit = () => {
    // Store in sessionStorage and navigate
    sessionStorage.setItem("purchaseData", JSON.stringify({
      ...data,
      lastPaydate: data.lastPaydate.toISOString(),
    }));
    navigate("/results");
  };

  const loadDemo = (index: number) => {
    setData(demoScenarios[index]);
  };

  return (
    <div className="app-container px-5 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground rounded-full px-4 py-1.5 text-xs font-semibold">
            <ShoppingBag className="w-3.5 h-3.5" />
            Budget Buddy by Sezzle
          </div>
          <h1 className="text-2xl font-extrabold leading-tight">
            Plan your purchase,{" "}
            <span className="text-primary">stress-free</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            See how Sezzle's pay-in-4 fits your paycheck schedule
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Item name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">What are you buying?</label>
            <input
              type="text"
              value={data.itemName}
              onChange={(e) => setData({ ...data, itemName: e.target.value })}
              placeholder="e.g., AirPods Pro"
              className="w-full bg-card border border-border rounded-lg px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/30 transition-shadow shadow-card"
            />
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Purchase amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">$</span>
              <input
                type="number"
                value={data.amount || ""}
                onChange={(e) => setData({ ...data, amount: Number(e.target.value) || 0 })}
                placeholder="0.00"
                className="w-full bg-card border border-border rounded-lg pl-8 pr-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/30 transition-shadow shadow-card"
              />
            </div>
            {data.amount > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-primary font-medium"
              >
                4 payments of ${installmentAmount.toFixed(2)}
              </motion.p>
            )}
          </div>

          {/* Frequency */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">How often do you get paid?</label>
            <div className="grid grid-cols-2 gap-2">
              {frequencies.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setData({ ...data, frequency: f.value })}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all",
                    data.frequency === f.value
                      ? "bg-primary text-primary-foreground border-primary shadow-button"
                      : "bg-card border-border text-foreground hover:border-primary/40 shadow-card"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Last payday */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">When was your last payday?</label>
            <Popover open={showCalendar} onOpenChange={setShowCalendar}>
              <PopoverTrigger asChild>
                <button className="w-full flex items-center justify-between bg-card border border-border rounded-lg px-4 py-3 text-sm font-medium shadow-card hover:border-primary/40 transition-all">
                  <span className={data.lastPaydate ? "" : "text-muted-foreground"}>
                    {data.lastPaydate ? format(data.lastPaydate, "EEEE, MMMM d, yyyy") : "Pick a date"}
                  </span>
                  <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={data.lastPaydate}
                  onSelect={(date) => {
                    if (date) setData({ ...data, lastPaydate: date });
                    setShowCalendar(false);
                  }}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Preview */}
        {data.amount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-elevated p-4 space-y-2"
          >
            <div className="text-xs font-semibold text-muted-foreground">Quick Preview</div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{data.itemName || "Your item"}</span>
              <span className="text-sm font-bold text-primary">${data.amount.toFixed(2)}</span>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex-1 h-1.5 rounded-full bg-primary/20">
                  <div className="h-full rounded-full bg-primary" style={{ width: "100%" }} />
                </div>
              ))}
            </div>
            <div className="text-[10px] text-muted-foreground">
              4 payments × ${installmentAmount.toFixed(2)} every 2 weeks
            </div>
          </motion.div>
        )}

        {/* CTA */}
        <button
          onClick={handleSubmit}
          disabled={!data.amount || !data.lastPaydate}
          className={cn(
            "w-full rounded-lg py-4 text-base font-bold transition-all",
            data.amount && data.lastPaydate
              ? "bg-primary text-primary-foreground shadow-button hover:opacity-90 active:scale-[0.98]"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          See My Plan 🚀
        </button>

        {/* Demo link */}
        <div className="text-center space-x-3">
          <button onClick={() => loadDemo(0)} className="text-xs text-primary font-medium hover:underline">
            Try: AirPods Pro
          </button>
          <button onClick={() => loadDemo(1)} className="text-xs text-primary font-medium hover:underline">
            Try: Galaxy Tablet
          </button>
        </div>
      </motion.div>
    </div>
  );
}
