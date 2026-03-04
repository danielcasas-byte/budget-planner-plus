import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { CheckCircle2, ExternalLink, ArrowLeft } from "lucide-react";
import { formatCurrency } from "@/lib/calculations";

export default function SuccessPage() {
  const navigate = useNavigate();

  const summary = useMemo(() => {
    try {
      const raw = sessionStorage.getItem("planSummary");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!summary) {
      navigate("/");
      return;
    }
    // Fire confetti
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ["#5B3F8C", "#8B6FBF", "#22c55e", "#facc15"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ["#5B3F8C", "#8B6FBF", "#22c55e", "#facc15"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, [summary, navigate]);

  if (!summary) return null;

  return (
    <div className="app-container px-5 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="space-y-6 text-center"
      >
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-success/15 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-success" />
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold">You're all set! 🎉</h1>
          <p className="text-sm text-muted-foreground">Your purchase plan is ready to go</p>
        </div>

        {/* Summary card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-elevated p-5 text-left space-y-3"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground">Item</span>
            <span className="text-sm font-bold">{summary.item}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground">Total</span>
            <span className="text-sm font-bold text-primary">{formatCurrency(summary.amount)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground">Per payment</span>
            <span className="text-sm font-bold">{formatCurrency(summary.amount / 4)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-muted-foreground">Budget Fit</span>
            <span className="text-sm font-bold">{summary.score}/100 — {summary.scoreLabel}</span>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          <a
            href="https://sezzle.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-lg py-4 bg-primary text-primary-foreground text-base font-bold shadow-button hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            Shop with Sezzle
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            onClick={() => navigate("/")}
            className="w-full rounded-lg py-3 bg-muted text-foreground text-sm font-semibold hover:bg-accent transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Plan Another Purchase
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
