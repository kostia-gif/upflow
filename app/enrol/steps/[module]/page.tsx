"use client"

import { ArrowLeft, BellRing } from "lucide-react"
import Link from "next/link"
import { notFound, useParams, useRouter } from "next/navigation"
import { useCallback, useState } from "react"
import { moduleComponentFor } from "@/components/apply/modules"
import { Lede, TextLink, Title } from "@/components/apply/primitives"
import { ProgressSegments } from "@/components/apply/step-frame"
import { advisorWording } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { moduleMeta } from "@/lib/config/modules"
import { moduleDescription, moduleTitle } from "@/lib/enrol/copy"
import { ENROL_STEPS_PATH, isLinearFlow } from "@/lib/enrol/routes"
import { canSetAside, stepAfter } from "@/lib/enrol/steps"
import type { ModuleId, ModuleStatus } from "@/lib/types"

export default function EnrolModulePage() {
  const params = useParams<{ module: string }>()
  const { modules, hydrated } = useApplication()
  const id = params.module as ModuleId

  // Before saved state loads, the step list is the default course's, which may not include this step.
  if (!hydrated) return null
  if (!modules.includes(id)) notFound()

  return <EnrolModule key={id} id={id} />
}

function EnrolModule({ id }: { id: ModuleId }) {
  const router = useRouter()
  const { app, brand, course, rep, modules, applySteps, totalSteps, nextModule, dispatch } = useApplication()
  const meta = moduleMeta[id]
  const Component = moduleComponentFor(course.flow, id)
  const index = modules.indexOf(id)
  const isLast = index === modules.length - 1
  const linear = isLinearFlow(course.flow)
  const backHref = !linear ? ENROL_STEPS_PATH : index === 0 ? "/" : `${ENROL_STEPS_PATH}/${modules[index - 1]}`
  // Read once on arrival, so finishing the step doesn't flash the "already done" note on the way out.
  const [doneOnArrival] = useState(() => !!app.modules[id] && app.modules[id] !== "todo")

  const onComplete = useCallback(
    (status: ModuleStatus, data?: Record<string, string>) => {
      dispatch({ type: "SET_MODULE_STATUS", module: id, status })
      if (data) dispatch({ type: "SET_MODULE_DATA", module: id, data })
      dispatch({ type: "SET_LAST_MODULE", module: id })
      if (isLast) {
        router.push("/enrol/done")
        return
      }
      const next = stepAfter(id, app, modules, nextModule)
      router.push(next ? `${ENROL_STEPS_PATH}/${next}` : ENROL_STEPS_PATH)
    },
    [app, dispatch, id, isLast, modules, nextModule, router],
  )

  return (
    <div className="flex flex-col gap-6 px-5 pb-10 pt-4">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          aria-label={linear ? "Back" : "Back to all steps"}
          className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-muted"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="flex-1">
          <ProgressSegments step={applySteps + index + 1} total={totalSteps} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Title>{moduleTitle(course, id)}</Title>
        <Lede>{moduleDescription(app, course, id, brand.country)}</Lede>
      </div>
      {doneOnArrival && (
        <p className="rounded-2xl bg-success-soft p-3 text-sm text-success">
          You&apos;ve already done this one. Going again replaces what you sent.
        </p>
      )}
      <Component onComplete={onComplete} />
      {linear && (
        <div className="flex flex-col items-center gap-1 border-t border-border pt-5 text-center">
          <TextLink className="gap-1.5" href="/enrol/finish-later">
            <BellRing className="size-4" aria-hidden /> Finish this later
          </TextLink>
          <p className="text-xs text-muted-foreground">
            Can&apos;t finish now? We&apos;ll text you a link to come back, and {advisorWording(rep).object} will
            follow up with advice.
          </p>
        </div>
      )}
      {!linear && !isLast && canSetAside(id) && (
        <div className="flex flex-col items-center gap-1 border-t border-border pt-5 text-center">
          <TextLink className="gap-1.5" href={`/enrol/finish-later?module=${id}`}>
            <BellRing className="size-4" aria-hidden /> Skip this step — remind me later
          </TextLink>
          <p className="text-xs text-muted-foreground">
            Don&apos;t have this handy? We&apos;ll text you a link and you carry on with the next one.
          </p>
        </div>
      )}
    </div>
  )
}
