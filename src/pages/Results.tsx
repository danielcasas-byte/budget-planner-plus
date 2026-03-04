import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, PartyPopper } from "lucide-react";
import { buildPlan, formatCurrency } from "@/lib/calculations";
import type { PurchaseData, InstallmentPlan } from "@/lib/calculations";
import PaycheckCalendar from "@/components/PaycheckCalendar";
import BudgetFitScore from "@/components/BudgetFitScore";
import BestTimeToBuy from "@/components/BestTimeToBuy";
import SqueezeCalculator from "@/components/SqueezeCalculator";

function SkeletonCard() {
  return (
    <div className="card-elevated p-5 space-y-3 animate-pulse">
      <div className="h-3 w-24 bg-muted rounded" />
      <div className="h-6 w-40 bg-muted rounded" />
      <div className="h-3 w-full bg-muted rounded" />
    </div>
  );
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [weeklyBudget, setWeeklyBudget] = useState(400);

  const purchaseData = useMemo<PurchaseData | null>(() => {
    try {
      const raw = sessionStorage.getItem("purchaseData");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        lastPaydate: new Date(parsed.lastPaydate),
        weeklyBudget,
      };
    } catch {
      return null;
    }
  }, [weeklyBudget]);

  const plan = useMemo<InstallmentPlan | null>(() => {
    if (!purchaseData) return null;
    return buildPlan(purchaseData, new Date());
  }, [purchaseData]);

  useEffect(() => {
    if (!purchaseData) {
      navigate("/");
      return;
    }
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, [purchaseData, navigate]);

  if (!purchaseData || !plan) return null;

  return (
    <div className="app-container px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center hover:bg-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold">Your Payment Plan</h1>
            <p className="text-xs text-muted-foreground">
              {purchaseData.itemName} — {formatCurrency(purchaseData.amount)}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <PaycheckCalendar plan={plan} />
            <BudgetFitScore score={plan.score} label={plan.scoreLabel} />
            <BestTimeToBuy
              bestDate={plan.bestDate}
              bestScore={plan.bestDateScore}
              currentScore={plan.score}
            />
            <SqueezeCalculator
              weeks={plan.squeezeWeeks}
              weeklyBudget={weeklyBudget}
              onBudgetChange={setWeeklyBudget}
            />

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  sessionStorage.setItem("planSummary", JSON.stringify({
                    item: purchaseData.itemName,
                    amount: purchaseData.amount,
                    score: plan.score,
                    scoreLabel: plan.scoreLabel,
                  }));
                  navigate("/success");
                }}
                className="w-full rounded-lg py-4 bg-primary text-primary-foreground text-base font-bold shadow-button hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <PartyPopper className="w-5 h-5" />
                I'm Ready to Buy!
              </button>
              <button
                onClick={() => navigate("/")}
                className="w-full rounded-lg py-3 bg-muted text-foreground text-sm font-semibold hover:bg-accent transition-colors"
              >
                Try a Different Amount
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
