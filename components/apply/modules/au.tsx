"use client"

import { HeartHandshake, ScanLine, type LucideIcon } from "lucide-react"
import { useCallback, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { MockCamera } from "@/components/apply/mock-camera"
import { OptionCards } from "@/components/apply/option-cards"
import { NativeSelect, PrimaryButton, SecondaryButton, TextLink } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { WhyWeAsk } from "@/components/apply/why-we-ask"
import { useApplication } from "@/lib/application/context"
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

type UsiPath = "have" | "lost" | "create" | "later"

const USI_PATHS: { id: UsiPath; title: string; description: string }[] = [
  { id: "have", title: "I have my USI", description: "Type it in and you're done." },
  { id: "lost", title: "I have one but can't find it", description: "We'll show you where to look it up." },
  { id: "create", title: "Create one for me", description: "A photo of one ID, and we do the rest." },
  { id: "later", title: "Do this later", description: "Carry on now and add it before you finish." },
]

const ID_TYPES = [
  "Driver's licence",
  "Medicare card",
  "Australian passport",
  "Birth certificate",
  "Citizenship certificate",
  "ImmiCard",
  "Visa with overseas passport",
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
  const { app } = useApplication()
  const [path, setPath] = useState<UsiPath>()
  const [usi, setUsi] = useState("")
  const [idType, setIdType] = useState<string>()
  const [read, setRead] = useState(false)
  const [town, setTown] = useState("")
  const [country, setCountry] = useState("")
  const onPhoto = useCallback(() => setRead(true), [])
  const fullName = [app.firstName, app.lastName].filter(Boolean).join(" ")
  const dob = app.moduleData.identity?.dob

  return (
    <div className="flex flex-col gap-6">
      <OptionCards
        label="Do you have a USI?"
        value={path}
        onChange={(id) => setPath(id as UsiPath)}
        options={USI_PATHS}
      />

      {path === "have" && (
        <div className="flex flex-col gap-5">
          <UsiField value={usi} onChange={setUsi} />
          <PrimaryButton disabled={!isUsi(usi)} onClick={() => onComplete("done", { method: "have", usi })}>
            Next
          </PrimaryButton>
        </div>
      )}

      {path === "lost" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
            <p>
              You can look it up on the government&apos;s USI website with the email or mobile you used when you
              got it. It takes about a minute.
            </p>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                toast("This would open the USI website. It's mocked in this prototype.")
              }}
              className="w-fit font-medium text-brand underline underline-offset-4"
            >
              Find my USI
            </a>
          </div>
          <UsiField value={usi} onChange={setUsi} />
          <PrimaryButton disabled={!isUsi(usi)} onClick={() => onComplete("done", { method: "found", usi })}>
            Next
          </PrimaryButton>
          <SecondaryButton onClick={() => onComplete("later", { method: "lost" })}>I&apos;ll add it later</SecondaryButton>
        </div>
      )}

      {path === "create" && !idType && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Pick one ID you have on you</h2>
          <OptionCards
            label="Pick one ID you have on you"
            value={idType}
            onChange={setIdType}
            options={ID_TYPES.map((t) => ({ id: t, title: t }))}
          />
        </div>
      )}

      {path === "create" && idType && !read && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <p>
              Using your <span className="font-semibold">{idType.toLowerCase()}</span>
            </p>
            <TextLink onClick={() => setIdType(undefined)} className="min-h-0">
              Change
            </TextLink>
          </div>
          <MockCamera label="Photo of your ID" hint="Lay it flat with all four corners in the frame." onResult={onPhoto} />
        </div>
      )}

      {path === "create" && idType && read && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 rounded-2xl bg-success-soft p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-success">
              <ScanLine className="size-4" aria-hidden /> Here&apos;s what we read
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Document</dt>
              <dd className="font-medium">{idType}</dd>
              {fullName && (
                <>
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-medium">{fullName}</dd>
                </>
              )}
              {dob && (
                <>
                  <dt className="text-muted-foreground">Date of birth</dt>
                  <dd className="font-medium">{dob}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Number</dt>
              <dd className="font-medium">Ending 4821</dd>
            </dl>
            <TextLink onClick={() => setRead(false)} className="min-h-0 w-fit">
              That&apos;s not right, retake
            </TextLink>
          </div>
          <TextField
            label="Town or city of birth"
            value={town}
            onChange={setTown}
            autoComplete="off"
            validate={(v) => (v.trim() ? null : "We need this one")}
          />
          <SelectField id="usi-country" label="Country of birth" value={country} onChange={setCountry} options={COUNTRIES} />
          <p className="text-sm leading-relaxed text-muted-foreground">
            We&apos;ll create your USI and text it to you.
          </p>
          <PrimaryButton
            disabled={!town.trim() || !country}
            onClick={() =>
              onComplete("checking", {
                method: "create",
                idType,
                townOfBirth: town.trim(),
                countryOfBirth: country,
              })
            }
          >
            Create my USI
          </PrimaryButton>
        </div>
      )}

      {path === "later" && (
        <PrimaryButton onClick={() => onComplete("later", { method: "later" })}>Skip for now</PrimaryButton>
      )}

      <WhyWeAsk>
        We can&apos;t issue your qualification without it. If you don&apos;t have one we can set it up for you, with
        your permission.
      </WhyWeAsk>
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
          {rep ? rep.name : "Your advisor"} will be in touch before you start to set this up.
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
