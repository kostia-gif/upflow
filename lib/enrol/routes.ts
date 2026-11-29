import { modulesForFlow } from "@/lib/config/modules"
import type { CourseConfig, FlowId } from "@/lib/types"

export const ENROL_STEPS_PATH = "/enrol/steps"

/** The screen between "about you" and the step list: build your course (2A) or your way in (2B). */
export function preStepsPath(course: CourseConfig) {
  return course.flow === "online-enrol-pay" ? "/enrol/build" : "/enrol/way-in"
}

/** Screens that come before the step list, counted in the progress bar. */
const PRE_STEPS: Record<FlowId, number> = {
  "nz-baseline": 3,
  "online-enrol-pay": 4,
  "online-apply-assess": 3,
  "online-three-step": 0,
}

export function preStepCount(flow: FlowId) {
  return PRE_STEPS[flow]
}

/** Flows with no overview: each step leads straight to the next, and none can be set aside. */
export function isLinearFlow(flow: FlowId) {
  return flow === "online-three-step"
}

/** Where a Spine 2 course begins. `detailsKnown` is for people arriving with their details already on file. */
export function enrolEntryPath(course: CourseConfig, detailsKnown = false) {
  if (isLinearFlow(course.flow)) return `${ENROL_STEPS_PATH}/${modulesForFlow(course)[0]}`
  return detailsKnown ? "/enrol/you" : "/enrol/start"
}
