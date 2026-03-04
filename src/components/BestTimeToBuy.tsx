import { motion, AnimatePresence } from "framer-motion";
import { isSameDay } from "date-fns";
import { useState } from "react";
import { formatDateShort } from "@/lib/calculations";

interface Props {
  bestDate: Date | null;
  bestScore: number;
  currentScore: number;
}

export default function BestTimeToBuy({ bestDate, bestScore, currentScore }: Props) {
  const [showWhy, setShowWhy] = useState(false);
  const today = new Date();
  const isToday = bestDate && isSameDay(bestDate, today);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="card-elevated p-5"
    >
      <h3 className="text-sm font-semibold text-muted-foreground mb-2">💡 Best Time to Buy</h3>

      {isToday ? (
        <p className="text-base font-bold">Today is a great day to buy! 🎉</p>
      ) : bestDate ? (
        <p className="text-base font-bold">
          Start your purchase on{" "}
          <span className="text-primary">{formatDateShort(bestDate)}</span>{" "}
          for a perfect fit
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">No ideal date found in the next 30 days.</p>
      )}

      {bestDate && !isToday && (
        <div className="mt-3 flex gap-3">
          <div className="flex-1 rounded-lg bg-muted p-3 text-center">
            <div className="text-[10px] font-medium text-muted-foreground mb-1">Now</div>
            <div className="text-2xl font-extrabold">{currentScore}</div>
            <div className="text-[10px] text-muted-foreground">/100</div>
          </div>
          <div className="flex-1 rounded-lg bg-accent p-3 text-center border-2 border-primary/20">
            <div className="text-[10px] font-medium text-primary mb-1">Best Date</div>
            <div className="text-2xl font-extrabold text-primary">{bestScore}</div>
            <div className="text-[10px] text-muted-foreground">/100</div>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowWhy(!showWhy)}
        className="mt-3 text-xs font-medium text-primary hover:underline"
      >
        {showWhy ? "Hide explanation" : "Show me why"}
      </button>

      <AnimatePresence>
        {showWhy && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="text-xs text-muted-foreground mt-2 overflow-hidden"
          >
            We checked every start date in the next 30 days and scored how well all 4 installments align with your paydays. The best date maximizes the number of payments that land right after you get paid.
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
