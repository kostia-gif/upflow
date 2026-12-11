import { MAX_MAJORS, priceFor } from "@/lib/config/courses"
import { addDays } from "@/lib/format"
import type { Application, CourseConfig, PricingTier } from "@/lib/types"

export type PaymentPlan = NonNullable<Application["paymentPlan"]>

export function formatMoney(amount: number) {
  return `$${amount.toLocaleString("en-AU", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export function tierFor(course: CourseConfig, app: Application): PricingTier | undefined {
  return priceFor(course, (app.majors ?? []).length)
}

/** Selected majors in the order they were picked. Every second one is the free one. */
export function selectedMajors(course: CourseConfig, app: Application) {
  return (app.majors ?? [])
    .slice(0, MAX_MAJORS)
    .map((id) => course.majors?.find((m) => m.id === id))
    .filter((m): m is { id: string; title: string } => !!m)
    .map((m, i) => ({ ...m, free: i % 2 === 1 }))
}

export function orderLabel(majorCount: number) {
  if (majorCount === 0) return "Diploma only"
  return `Diploma + ${majorCount} major${majorCount === 1 ? "" : "s"}`
}

export function majorsLabel(majorCount: number) {
  if (majorCount === 0) return "No majors added"
  return `With ${majorCount} Advanced Study Major${majorCount === 1 ? "" : "s"}`
}

export type PlanQuote = {
  today: number
  total: number
  /** What going upfront saves against paying in instalments. */
  saving: number
  instalments?: { each: number; count: number; unit: "month" | "fortnight"; adjective: "monthly" | "fortnightly" }
}

export function quoteFor(tier: PricingTier, plan: PaymentPlan): PlanQuote {
  const instalmentTotal = tier.monthly * tier.months
  const saving = instalmentTotal - tier.upfront
  if (plan === "monthly") {
    return {
      today: tier.monthly,
      total: instalmentTotal,
      saving,
      instalments: { each: tier.monthly, count: tier.months, unit: "month", adjective: "monthly" },
    }
  }
  if (plan === "fortnightly") {
    return {
      today: tier.fortnightly,
      total: tier.fortnightly * tier.fortnights,
      saving,
      instalments: { each: tier.fortnightly, count: tier.fortnights, unit: "fortnight", adjective: "fortnightly" },
    }
  }
  if (plan === "upfront") return { today: tier.upfront, total: tier.upfront, saving }
  return { today: 0, total: 0, saving }
}

/** When the first payment falls: "this month" for a monthly plan, "today" for a single payment. */
export function firstPaymentPeriod(quote: PlanQuote) {
  return quote.instalments ? `this ${quote.instalments.unit}` : "today"
}

/** What follows the first payment, with the total. Shown wherever an instalment amount leads. */
export function remainingLine(quote: PlanQuote) {
  if (!quote.instalments) return undefined
  const { count, adjective } = quote.instalments
  return `Then ${count - 1} ${adjective} payments, ${formatMoney(quote.total)} in total.`
}

export const PLAN_TITLES: Record<PaymentPlan, string> = {
  monthly: "Pay monthly",
  fortnightly: "Pay fortnightly",
  weekly: "Pay weekly",
  upfront: "Pay upfront and save",
  contact: "Talk to me first, or I need an invoice",
}

/** What a single-price course costs on the chosen plan, e.g. "$168.46 a week". */
export function planPriceLine(course: CourseConfig, plan: PaymentPlan): string | undefined {
  const pricing = course.planPricing
  if (!pricing) return undefined
  if (plan === "upfront") return `${formatMoney(pricing.upfront)} once`
  if (plan === "weekly") return `${formatMoney(pricing.weekly)} a week`
  if (plan === "fortnightly") return `${formatMoney(pricing.fortnightly)} a fortnight`
  return undefined
}

export function practicalLine(course: CourseConfig) {
  if (!course.practical) return undefined
  const { sessions, each } = course.practical
  return `Plus ${sessions} practical sessions at ${formatMoney(each)} each, paid as you take them (${formatMoney(sessions * each)}).`
}

export function nextPaymentDate(plan: PaymentPlan, paidAt: string): string | undefined {
  if (plan === "fortnightly") return addDays(14, new Date(paidAt))
  if (plan === "monthly") {
    const d = new Date(paidAt)
    d.setMonth(d.getMonth() + 1)
    return d.toISOString()
  }
  return undefined
}
