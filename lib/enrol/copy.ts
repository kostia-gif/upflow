import { moduleMeta } from "@/lib/config/modules"
import { DEGREE_ON_FILE } from "@/lib/enrol/masters"
import type { Application, Country, CourseConfig, FlowId, ModuleId } from "@/lib/types"

type FlowCopy = Partial<Record<FlowId, Partial<Record<ModuleId, string>>>>

/** Step titles that differ from the shared wording for a given flow. */
const flowTitles: FlowCopy = {
  "online-three-step": {
    pay: "How do you want to pay?",
  },
}

/** Step descriptions that differ from the shared wording for a given flow. */
const flowDescriptions: FlowCopy = {
  "online-apply-assess": {
    money: "You pay per subject, each trimester. Nothing is due today.",
    sign: "Check it over and submit. Last step.",
  },
  "online-three-step": {
    pay: "Nothing is charged until we've called you and checked the course is right for you.",
  },
}

export function moduleTitle(course: CourseConfig, id: ModuleId) {
  return flowTitles[course.flow]?.[id] ?? moduleMeta[id].title
}

export function moduleDescription(app: Application, course: CourseConfig, id: ModuleId, country: Country) {
  if (id === "degree" && app.moduleData.degree?.method === DEGREE_ON_FILE) return "We have this on file."
  return flowDescriptions[course.flow]?.[id] ?? moduleMeta[id].description[country]
}
