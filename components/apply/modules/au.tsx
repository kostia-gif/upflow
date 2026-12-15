"use client"

import { HeartHandshake, type LucideIcon } from "lucide-react"
import { useState, type ReactNode } from "react"
import { OptionCards } from "@/components/apply/option-cards"
import { NativeSelect, PrimaryButton } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { WhyWeAsk } from "@/components/apply/why-we-ask"
import { useApplication } from "@/lib/application/context"
import { USI_FOLLOW_UP } from "@/lib/enrol/usi"
import { advisorWording } from "@/lib/application/advisor"
import type { ModuleProps } from "./types"

export const COUNTRIES = [
  "Australia",
  "New Zealand",
  "United Kingdom",
  "India",
  "China",
  "Philippines",
  "Vietnam",
  "South Africa",
  "Other",
]

export const YES_NO = ["Yes", "No"]

function InfoBox({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-muted p-3 text-sm leading-relaxed">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
      <p>{children}</p>
    </div>
  )
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  optional,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  optional?: boolean
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional && <span className="ml-1.5 font-normal text-muted-foreground">Optional</span>}
      </label>
      <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose one</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
}

/** Saved as the USI step's method when the applicant has no USI and student services will follow up. */

export const USI_FOLLOW_UP_NOTE = "Student services will contact you after you enrol to set one up."

type UsiPath = "have" | "none"

const USI_PATHS: { id: UsiPath; title: string; description: string }[] = [
  { id: "have", title: "I have one", description: "Type it in and you're done." },
  { id: "none", title: "I don't have one", description: "Contact me after I enrol to set one up." },
]

export const isUsi = (v: string) => /^[A-Z0-9]{10}$/.test(v)

export function UsiField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <TextField
      label="Your USI"
      value={value}
      onChange={(v) => onChange(v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
      maxLength={10}
      autoCapitalize="characters"
      autoComplete="off"
      spellCheck={false}
      placeholder="10 letters and numbers"
      className="uppercase tracking-[0.2em] placeholder:normal-case placeholder:tracking-normal"
      validate={(v) => (isUsi(v) ? null : "A USI is 10 letters and numbers")}
    />
  )
}

export function UsiModule({ onComplete }: ModuleProps) {
  const [path, setPath] = useState<UsiPath>()
  const [usi, setUsi] = useState("")
  const ready = path === "none" || (path === "have" && isUsi(usi))

  return (
    <div className="flex flex-col gap-6">
      <OptionCards
        label="Do you have a USI?"
        value={path}
        onChange={(id) => setPath(id as UsiPath)}
        options={USI_PATHS}
      />

      {path === "have" && <UsiField value={usi} onChange={setUsi} />}
      {path === "none" && (
        <p role="status" className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">
          No problem. {USI_FOLLOW_UP_NOTE} There&apos;s nothing to send us now.
        </p>
      )}

      <WhyWeAsk>
        {
          "We can't issue your qualification without it. If you don't have one, student services will help you get it after you enrol."
        }
      </WhyWeAsk>

      <PrimaryButton
        disabled={!ready}
        onClick={() => onComplete("done", path === "have" ? { method: "have", usi } : { method: USI_FOLLOW_UP })}
      >
        Next
      </PrimaryButton>
    </div>
  )
}

export const DISABILITY_TYPES = [
  "Hearing",
  "Physical",
  "Intellectual",
  "Learning",
  "Mental health",
  "Acquired brain impairment",
  "Vision",
  "Medical condition",
  "Other",
  "Prefer not to say",
]

export function SupportNeedsModule({ onComplete }: ModuleProps) {
  const { rep } = useApplication()
  const [literacy, setLiteracy] = useState<string>()
  const [disability, setDisability] = useState<string>()
  const [disabilityType, setDisabilityType] = useState("")
  const [plan, setPlan] = useState<string>()
  const complete = !!literacy && !!disability && !!plan
  const anyYes = [literacy, disability, plan].includes("Yes")

  return (
    <div className="flex flex-col gap-6">
      <InfoBox icon={HeartHandshake}>This is so we can help, and it never counts against you.</InfoBox>
      <Segmented
        label="Would help with reading, writing or numbers be useful?"
        options={YES_NO}
        value={literacy}
        onChange={setLiteracy}
      />
      <Segmented
        label="Do you live with a disability, impairment or long-term condition?"
        options={YES_NO}
        value={disability}
        onChange={setDisability}
      />
      {disability === "Yes" && (
        <SelectField
          id="disability-type"
          label="Which best describes it?"
          value={disabilityType}
          onChange={setDisabilityType}
          options={DISABILITY_TYPES}
          optional
        />
      )}
      <Segmented label="Would you like a learning support plan?" options={YES_NO} value={plan} onChange={setPlan} />
      {anyYes && (
        <p role="status" className="rounded-2xl bg-brand-soft p-3 text-sm leading-relaxed">
          {advisorWording(rep).subject} will be in touch before you start to set this up.
        </p>
      )}
      <PrimaryButton
        disabled={!complete}
        onClick={() =>
          onComplete("done", {
            literacy: literacy ?? "",
            disability: disability ?? "",
            disabilityType: disability === "Yes" ? disabilityType : "",
            supportPlan: plan ?? "",
          })
        }
      >
        Next
      </PrimaryButton>
    </div>
  )
}
