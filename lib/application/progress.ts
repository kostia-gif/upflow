import type { FlowId, ModuleId } from "@/lib/types"

/** Flows this short show every step; longer ones collapse into stages so the count isn't daunting. */
export const MAX_NUMBERED_STEPS = 5

/** The steps that close out each flow, shown as its last stage. */
const CLOSING_STAGE: Record<FlowId, { label: string; modules: ModuleId[] }> = {
  "nz-baseline": { label: "Review and sign", modules: ["sign"] },
  "online-enrol-pay": { label: "Secure your place", modules: ["plan", "declarations", "pay"] },
  "online-apply-assess": { label: "Funding and submit", modules: ["money", "sign"] },
  "online-three-step": { label: "Payment", modules: ["pay"] },
}

export type ProgressStage = { label: string; filled: number }

/**
 * Collapses a flow into up to three stages. `step` is the 1-based step the applicant is on,
 * counted across the screens before the step list (`preSteps`) and the steps themselves.
 */
export function progressStages(flow: FlowId, preSteps: number, modules: ModuleId[], step: number) {
  const closing = CLOSING_STAGE[flow]
  const closingCount = modules.filter((m) => closing.modules.includes(m)).length
  const sizes = [
    { label: "Getting started", steps: preSteps },
    { label: "Your details", steps: modules.length - closingCount },
    { label: closing.label, steps: closingCount },
  ].filter((s) => s.steps > 0)

  let before = 0
  let currentIndex = sizes.length - 1
  const stages: ProgressStage[] = sizes.map((s, i) => {
    const filled = Math.min(1, Math.max(0, (step - before) / s.steps))
    if (step > before && step <= before + s.steps) currentIndex = i
    before += s.steps
    return { label: s.label, filled }
  })
  if (step <= 0) currentIndex = 0

  return { stages, currentIndex, percent: before > 0 ? Math.round((Math.min(step, before) / before) * 100) : 0 }
}
