import { addDays, addWeeks, startOfWeek, endOfWeek, format, differenceInDays, isSameDay, isWithinInterval } from "date-fns";

export type PayFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";

export interface PurchaseData {
  itemName: string;
  amount: number;
  frequency: PayFrequency;
  lastPaydate: Date;
  weeklyBudget: number;
}

export interface InstallmentPlan {
  installments: { date: Date; amount: number; index: number }[];
  paydays: Date[];
  score: number;
  scoreLabel: string;
  bestDate: Date | null;
  bestDateScore: number;
  squeezeWeeks: SqueezeWeek[];
}

export interface SqueezeWeek {
  weekStart: Date;
  weekEnd: Date;
  label: string;
  payday: Date | null;
  payAmount: number;
  installment: { date: Date; amount: number } | null;
  buffer: number;
  status: "green" | "yellow" | "red";
}

export function generatePaydays(lastPaydate: Date, frequency: PayFrequency, count: number = 12): Date[] {
  const paydays: Date[] = [];
  let current = new Date(lastPaydate);

  for (let i = 0; i < count; i++) {
    paydays.push(new Date(current));
    switch (frequency) {
      case "weekly":
        current = addDays(current, 7);
        break;
      case "biweekly":
        current = addDays(current, 14);
        break;
      case "semimonthly":
        if (current.getDate() <= 15) {
          current = new Date(current.getFullYear(), current.getMonth(), current.getDate() <= 1 ? 15 : current.getDate() + 14);
          if (current.getDate() > 15) current.setDate(15);
        } else {
          current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
        }
        break;
      case "monthly":
        current = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
        break;
    }
  }

  // Also add past paydays going backward for context
  let pastDate = new Date(lastPaydate);
  for (let i = 0; i < 4; i++) {
    switch (frequency) {
      case "weekly":
        pastDate = addDays(pastDate, -7);
        break;
      case "biweekly":
        pastDate = addDays(pastDate, -14);
        break;
      case "semimonthly":
        pastDate = addDays(pastDate, -15);
        break;
      case "monthly":
        pastDate = new Date(pastDate.getFullYear(), pastDate.getMonth() - 1, pastDate.getDate());
        break;
    }
    paydays.unshift(new Date(pastDate));
  }

  return paydays;
}

export function generateInstallments(purchaseDate: Date, totalAmount: number): { date: Date; amount: number; index: number }[] {
  const installmentAmount = Math.ceil((totalAmount / 4) * 100) / 100;
  const lastInstallment = totalAmount - installmentAmount * 3;

  return [0, 14, 28, 42].map((days, index) => ({
    date: addDays(purchaseDate, days),
    amount: index === 3 ? Math.round(lastInstallment * 100) / 100 : installmentAmount,
    index,
  }));
}

function getClosestPaydayBefore(date: Date, paydays: Date[]): { payday: Date; daysDiff: number } | null {
  let closest: { payday: Date; daysDiff: number } | null = null;
  for (const payday of paydays) {
    const diff = differenceInDays(date, payday);
    if (diff >= 0 && (!closest || diff < closest.daysDiff)) {
      closest = { payday, daysDiff: diff };
    }
  }
  return closest;
}

function getClosestPaydayAfter(date: Date, paydays: Date[]): { payday: Date; daysDiff: number } | null {
  let closest: { payday: Date; daysDiff: number } | null = null;
  for (const payday of paydays) {
    const diff = differenceInDays(payday, date);
    if (diff >= 0 && (!closest || diff < closest.daysDiff)) {
      closest = { payday, daysDiff: diff };
    }
  }
  return closest;
}

export function getInstallmentTiming(installmentDate: Date, paydays: Date[]): "great" | "tight" | "normal" {
  const before = getClosestPaydayBefore(installmentDate, paydays);
  const after = getClosestPaydayAfter(installmentDate, paydays);

  // Within 2 days after a payday
  if (before && before.daysDiff <= 2) return "great";
  // On a payday
  if (after && after.daysDiff === 0) return "great";
  // More than 5 days before next payday (i.e., far from any payday)
  if (after && after.daysDiff > 5 && (!before || before.daysDiff > 2)) return "tight";

  return "normal";
}

export function calculateBudgetFitScore(installments: { date: Date }[], paydays: Date[]): { score: number; label: string } {
  let score = 0;
  for (const inst of installments) {
    const timing = getInstallmentTiming(inst.date, paydays);
    if (timing === "great") score += 25;
    else if (timing === "normal") score += 12;
  }

  let label: string;
  if (score >= 80) label = "Excellent Fit";
  else if (score >= 60) label = "Good Fit";
  else if (score >= 40) label = "Manageable";
  else label = "Tight — consider waiting";

  return { score, label };
}

export function findBestTimeToBuy(frequency: PayFrequency, lastPaydate: Date, totalAmount: number): { date: Date; score: number } {
  const paydays = generatePaydays(lastPaydate, frequency, 20);
  const today = new Date();
  let bestDate = today;
  let bestScore = 0;

  for (let i = 0; i <= 30; i++) {
    const candidateDate = addDays(today, i);
    const installments = generateInstallments(candidateDate, totalAmount);
    const { score } = calculateBudgetFitScore(installments, paydays);
    if (score > bestScore) {
      bestScore = score;
      bestDate = candidateDate;
    }
  }

  return { date: bestDate, score: bestScore };
}

export function calculateSqueezeWeeks(
  purchaseDate: Date,
  totalAmount: number,
  paydays: Date[],
  weeklyBudget: number
): SqueezeWeek[] {
  const installments = generateInstallments(purchaseDate, totalAmount);
  const weeks: SqueezeWeek[] = [];
  const weekStart = startOfWeek(purchaseDate, { weekStartsOn: 0 });

  for (let i = 0; i < 7; i++) {
    const ws = addWeeks(weekStart, i);
    const we = endOfWeek(ws, { weekStartsOn: 0 });

    const weekPayday = paydays.find((p) =>
      isWithinInterval(p, { start: ws, end: we })
    );

    const weekInstallment = installments.find((inst) =>
      isWithinInterval(inst.date, { start: ws, end: we })
    );

    const payAmount = weekPayday ? weeklyBudget : 0;
    const installmentAmount = weekInstallment ? weekInstallment.amount : 0;
    const buffer = weeklyBudget - installmentAmount;

    let status: "green" | "yellow" | "red";
    if (buffer >= weeklyBudget * 0.5) status = "green";
    else if (buffer >= weeklyBudget * 0.2) status = "yellow";
    else status = "red";

    weeks.push({
      weekStart: ws,
      weekEnd: we,
      label: `Week ${i + 1}`,
      payday: weekPayday || null,
      payAmount,
      installment: weekInstallment ? { date: weekInstallment.date, amount: weekInstallment.amount } : null,
      buffer,
      status,
    });
  }

  return weeks;
}

export function buildPlan(data: PurchaseData, purchaseDate: Date): InstallmentPlan {
  const paydays = generatePaydays(data.lastPaydate, data.frequency, 20);
  const installments = generateInstallments(purchaseDate, data.amount);
  const { score, label } = calculateBudgetFitScore(installments, paydays);
  const best = findBestTimeToBuy(data.frequency, data.lastPaydate, data.amount);
  const squeezeWeeks = calculateSqueezeWeeks(purchaseDate, data.amount, paydays, data.weeklyBudget);

  return {
    installments,
    paydays,
    score,
    scoreLabel: label,
    bestDate: best.date,
    bestDateScore: best.score,
    squeezeWeeks,
  };
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDateShort(date: Date): string {
  return format(date, "EEE, MMMM d");
}
