"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect } from "react"
import { toast } from "sonner"
import { useApplication } from "@/lib/application/context"
import { returningFixture } from "@/lib/application/reducer"
import { AIPC_DIPLOMA_ID, getCourse } from "@/lib/config/courses"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"

function WelcomeBackRedirect() {
  const router = useRouter()
  const params = useSearchParams()
  const { state, course: current, dispatch, hydrated } = useApplication()

  useEffect(() => {
    if (!hydrated) return
    const requested = getCourse(params.get("course") ?? undefined)
    const course =
      requested && requested.flow !== "nz-baseline"
        ? requested
        : current.flow !== "nz-baseline"
          ? current
          : getCourse(AIPC_DIPLOMA_ID)
    if (!course) return
    const fromText = params.get("via") === "sms"
    const alreadyLoaded = state.app.courseId === course.id && !!state.app.submittedAt

    // A link minted for a verified number signs the browser in silently — no code screen.
    dispatch({ type: "SET_DEV", dev: { returning: true, returningVerified: fromText, aipcLegacy: false } })
    if (!(fromText && alreadyLoaded)) dispatch({ type: "LOAD_APP", app: returningFixture(course.brand, course.id) })
    if (fromText) {
      toast.success("Signed in from your text message", { description: "Same enrolment, picked up where you left it." })
    }
    const to = params.get("to")
    router.replace(to === "done" ? "/enrol/done" : to ? `${ENROL_STEPS_PATH}/${to}` : ENROL_STEPS_PATH)
    // Deep-link entry: once storage is read, seed the returning fixture (unless thread progress already exists), then hand off to the hub or a step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated])

  return null
}

export default function EnrolWelcomeBackPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-10 text-sm text-muted-foreground" aria-live="polite">
      Finding your application…
      <Suspense>
        <WelcomeBackRedirect />
      </Suspense>
    </div>
  )
}
