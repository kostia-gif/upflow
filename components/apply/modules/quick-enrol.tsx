"use client"

import { CircleCheck } from "lucide-react"
import { useCallback, useState, type ReactNode } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { AgreementChecks, allAgreed, type Agreement } from "@/components/apply/agreement-checks"
import { MockCamera } from "@/components/apply/mock-camera"
import { OptionCards } from "@/components/apply/option-cards"
import {
  emptyPaymentMethod,
  paymentAuthority,
  paymentMethodLabel,
  PaymentMethodPicker,
  paymentMethodReady,
  type PaymentKind,
} from "@/components/apply/payment-method"
import { PrimaryButton, TextLink } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { useApplication } from "@/lib/application/context"
import { formatMoney, type PaymentPlan } from "@/lib/enrol/pricing"
import { isValidEmail, isValidMobile } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DISABILITY_TYPES, isUsi, SelectField, UsiField, YES_NO } from "./au"
import {
  aboutYouComplete,
  aboutYouData,
  AboutYouFields,
  educationComplete,
  educationData,
  EducationFields,
  emptyEducation,
  emptyWork,
  initialAboutYou,
  workComplete,
  workData,
  WorkFields,
} from "./au-profile"
import type { ModuleProps } from "./types"

const STATES = ["ACT", "NSW", "NT", "QLD", "SA", "TAS", "VIC", "WA"]

const GENDERS = ["Female", "Male", "Non-binary or another term", "Prefer not to say"]

const isDate = (v: string) => /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(v.trim())
const isPostcode = (v: string) => /^\d{4}$/.test(v)

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        {note && <p className="text-sm leading-relaxed text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  )
}

export function DetailsModule({ onComplete }: ModuleProps) {
  const { app, brand, dispatch } = useApplication()
  const [form, setForm] = useState(() => {
    const saved = app.moduleData.details ?? {}
    return {
      firstName: app.firstName ?? "",
      lastName: app.lastName ?? "",
      preferredName: saved.preferredName ?? "",
      email: app.email ?? "",
      mobile: app.mobile ?? "",
      street: saved.street ?? "",
      suburb: saved.suburb ?? "",
      state: saved.state ?? "",
      postcode: saved.postcode ?? "",
      dob: saved.dob ?? "",
      gender: saved.gender ?? "",
      priorCourse: saved.priorCourse ?? "",
    }
  })
  const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }))

  const complete =
    !!form.firstName.trim() &&
    !!form.lastName.trim() &&
    isValidEmail(form.email) &&
    isValidMobile(form.mobile) &&
    !!form.street.trim() &&
    !!form.suburb.trim() &&
    !!form.state &&
    isPostcode(form.postcode) &&
    isDate(form.dob) &&
    !!form.gender &&
    !!form.priorCourse

  function next() {
    const { firstName, lastName, email, mobile, ...rest } = form
    dispatch({
      type: "SET_FIELDS",
      fields: { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), mobile: mobile.trim() },
    })
    dispatch({ type: "ASSIGN_ADVISOR" })
    onComplete("done", rest)
  }

  return (
    <div className="flex flex-col gap-6">
      <Section title="You">
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="First name"
            value={form.firstName}
            onChange={set("firstName")}
            autoComplete="given-name"
            validate={(v) => (v.trim() ? null : "We need this one")}
          />
          <TextField
            label="Last name"
            value={form.lastName}
            onChange={set("lastName")}
            autoComplete="family-name"
            validate={(v) => (v.trim() ? null : "We need this one")}
          />
        </div>
        <TextField
          label="Preferred name"
          value={form.preferredName}
          onChange={set("preferredName")}
          autoComplete="nickname"
          helper="Optional. What should we call you?"
        />
        <TextField
          label="Email"
          value={form.email}
          onChange={set("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          validate={(v) => (isValidEmail(v) ? null : "Check the email address")}
        />
        <TextField
          label="Mobile"
          value={form.mobile}
          onChange={set("mobile")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="04xx xxx xxx"
          validate={(v) => (isValidMobile(v) ? null : "That doesn't look like a mobile number")}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Date of birth"
            value={form.dob}
            onChange={set("dob")}
            inputMode="numeric"
            autoComplete="bday"
            placeholder="DD/MM/YYYY"
            validate={(v) => (isDate(v) ? null : "Use DD/MM/YYYY")}
          />
          <SelectField id="details-gender" label="Gender" value={form.gender} onChange={set("gender")} options={GENDERS} />
        </div>
      </Section>

      <Section title="Where you live">
        <TextField
          label="Street address"
          value={form.street}
          onChange={set("street")}
          autoComplete="address-line1"
          helper="Where you live, not a PO Box."
        />
        <TextField label="Suburb" value={form.suburb} onChange={set("suburb")} autoComplete="address-level2" />
        <div className="grid grid-cols-2 gap-3">
          <SelectField id="details-state" label="State" value={form.state} onChange={set("state")} options={STATES} />
          <TextField
            label="Postcode"
            value={form.postcode}
            onChange={(v) => set("postcode")(v.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            maxLength={4}
            autoComplete="postal-code"
            validate={(v) => (isPostcode(v) ? null : "Four digits")}
          />
        </div>
      </Section>

      <Section title="One quick question">
        <Segmented
          label="Have you completed an equivalent or higher level course in Australia?"
          options={YES_NO}
          value={form.priorCourse || undefined}
          onChange={set("priorCourse")}
        />
      </Section>

      <label className="flex items-start gap-3 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
        <Checkbox
          checked={!!app.contactConsent}
          onCheckedChange={(v) => dispatch({ type: "SET_FIELDS", fields: { contactConsent: v === true } })}
          className="mt-0.5"
        />
        <span>
          Let {brand.shortName} reach out by text or email if anything&apos;s needed to finish my application.
          <span className="mt-0.5 block text-xs text-muted-foreground">Not marketing. Reply STOP any time.</span>
        </span>
      </label>

      <PrimaryButton disabled={!complete} onClick={next}>
        Next
      </PrimaryButton>
    </div>
  )
}

const CREDIT_OPTIONS = ["Recognition of prior learning", "Credit transfer from another course"]

const USI_HELP = [
  { value: "create", label: "Create or find one for me" },
  { value: "self", label: "I'll create one myself" },
]

export function FurtherInfoModule({ onComplete }: ModuleProps) {
  const { app, brand, dispatch } = useApplication()
  const [credit, setCredit] = useState<string[]>([])
  const [education, setEducation] = useState(emptyEducation)
  const [hasUsi, setHasUsi] = useState<string>()
  const [usi, setUsi] = useState("")
  const [usiHelp, setUsiHelp] = useState<string>()
  const [townOfBirth, setTownOfBirth] = useState("")
  const [work, setWork] = useState(emptyWork)
  const [about, setAbout] = useState(() => initialAboutYou(app))
  const [disability, setDisability] = useState<string>()
  const [disabilityType, setDisabilityType] = useState("")
  const [idPhoto, setIdPhoto] = useState<"added" | "later">()
  const onPhoto = useCallback(() => setIdPhoto("added"), [])

  const wantsUsiCreated = hasUsi === "No" && usiHelp === "create"
  const usiReady =
    hasUsi === "Yes" ? isUsi(usi) : hasUsi === "No" && (usiHelp === "self" || (wantsUsiCreated && !!townOfBirth.trim()))

  const ready =
    educationComplete(education) && usiReady && workComplete(work) && aboutYouComplete(about) && !!disability && !!idPhoto

  function toggleCredit(option: string) {
    setCredit((current) => (current.includes(option) ? current.filter((x) => x !== option) : [...current, option]))
  }

  function finish() {
    dispatch({ type: "SET_FIELDS", fields: { citizenship: about.citizenship } })
    onComplete("done", {
      ...educationData(education),
      ...workData(work),
      ...aboutYouData(about),
      credit: credit.join(", "),
      usi: hasUsi === "Yes" ? usi : "",
      usiHelp: hasUsi === "No" ? (usiHelp ?? "") : "",
      townOfBirth: wantsUsiCreated ? townOfBirth.trim() : "",
      disability: disability ?? "",
      disabilityType: disability === "Yes" ? disabilityType : "",
      idPhoto: idPhoto ?? "",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <Section title="Credit for what you've done" note="Optional. Pick either and we'll follow up with you.">
        <div className="flex flex-wrap gap-2">
          {CREDIT_OPTIONS.map((option) => {
            const active = credit.includes(option)
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCredit(option)}
                className={cn(
                  "min-h-11 rounded-full border-2 px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border text-foreground/80 hover:border-foreground/30",
                )}
              >
                {option}
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Your education">
        <EducationFields value={education} onChange={setEducation} />
      </Section>

      <Section title="Your USI" note="Your Unique Student Identifier. Everyone studying in Australia needs one.">
        <Segmented label="Do you have a USI?" options={YES_NO} value={hasUsi} onChange={setHasUsi} />
        {hasUsi === "Yes" && <UsiField value={usi} onChange={setUsi} />}
        {hasUsi === "No" && (
          <Segmented
            label="How should we sort it?"
            options={USI_HELP}
            value={usiHelp}
            onChange={setUsiHelp}
            helper={`Choosing the first gives ${brand.shortName} permission to create or look up your USI for you.`}
          />
        )}
        {wantsUsiCreated && (
          <TextField
            label="Town or city of birth"
            value={townOfBirth}
            onChange={setTownOfBirth}
            autoComplete="off"
            helper="The USI registry asks for this."
          />
        )}
      </Section>

      <Section title="Your work and goals">
        <WorkFields value={work} onChange={setWork} />
      </Section>

      <Section title="About you" note="The government asks every provider for these. They never affect your enrolment.">
        <AboutYouFields value={about} onChange={setAbout} />
        <Segmented
          label="Do you live with a disability, impairment or long-term condition?"
          options={YES_NO}
          value={disability}
          onChange={setDisability}
        />
        {disability === "Yes" && (
          <SelectField
            id="further-disability-type"
            label="Which best describes it?"
            value={disabilityType}
            onChange={setDisabilityType}
            options={DISABILITY_TYPES}
            optional
          />
        )}
      </Section>

      <Section title="Photo ID" note="A driver licence or passport.">
        {idPhoto === "added" ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-success-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-success">
              <CircleCheck className="size-4" aria-hidden /> ID photo added
            </p>
            <TextLink onClick={() => setIdPhoto(undefined)} className="min-h-0">
              Retake
            </TextLink>
          </div>
        ) : idPhoto === "later" ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-4 text-sm">
            <p>We&apos;ll remind you to send it.</p>
            <TextLink onClick={() => setIdPhoto(undefined)} className="min-h-0">
              Add it now
            </TextLink>
          </div>
        ) : (
          <>
            <MockCamera
              label="Photo of your ID"
              uploadLabel="Upload a file (PDF or image)"
              hint="Lay it flat with all four corners in the frame."
              onResult={onPhoto}
            />
            <div className="flex justify-center">
              <TextLink onClick={() => setIdPhoto("later")}>I&apos;ll send it later</TextLink>
            </div>
          </>
        )}
      </Section>

      <PrimaryButton disabled={!ready} onClick={finish}>
        Next
      </PrimaryButton>
    </div>
  )
}

const QUICK_PLANS: PaymentPlan[] = ["upfront", "weekly", "fortnightly"]

export function QuickPayModule({ onComplete }: ModuleProps) {
  const { app, brand, course, dispatch } = useApplication()
  const [payment, setPayment] = useState(emptyPaymentMethod)
  const [agreed, setAgreed] = useState<Record<string, boolean>>({})
  const pricing = course.planPricing
  const plan = app.paymentPlan && QUICK_PLANS.includes(app.paymentPlan) ? app.paymentPlan : undefined

  if (!pricing) {
    return <p className="rounded-2xl bg-muted p-4 text-sm">This course doesn&apos;t have payment options set up.</p>
  }

  const kind: PaymentKind = plan === "upfront" ? "one-off" : "instalments"
  const authority = plan ? paymentAuthority(payment, kind, brand.shortName) : undefined
  const agreements: Agreement[] = [
    {
      id: "truth",
      label: `What I've told you is true, and I've read ${brand.shortName}'s Terms and Conditions.`,
    },
    ...(authority ? [authority] : []),
  ]
  const ready = !!plan && paymentMethodReady(payment, kind) && allAgreed(agreements, agreed)

  return (
    <div className="flex flex-col gap-6">
      <OptionCards
        label="How would you like to pay?"
        value={plan}
        onChange={(id) => dispatch({ type: "SET_FIELDS", fields: { paymentPlan: id as PaymentPlan } })}
        options={[
          {
            id: "upfront",
            title: "Pay upfront",
            tag: `Save ${pricing.upfrontSaving}`,
            description: `${formatMoney(pricing.upfront)} once.`,
          },
          { id: "weekly", title: "Pay weekly", description: `${formatMoney(pricing.weekly)} a week.` },
          { id: "fortnightly", title: "Pay fortnightly", description: `${formatMoney(pricing.fortnightly)} a fortnight.` },
        ]}
      />

      {plan && (
        <section aria-labelledby="quick-payment-method" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="quick-payment-method" className="text-sm font-semibold">
              Pay with
            </h2>
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
              Test mode, no payment is taken
            </span>
          </div>
          <PaymentMethodPicker kind={kind} value={payment} onChange={setPayment} />
        </section>
      )}

      <AgreementChecks items={agreements} checked={agreed} onChange={setAgreed} />

      <PrimaryButton
        disabled={!ready}
        onClick={() =>
          onComplete("sent", {
            plan: plan ?? "",
            method: payment.method ?? "",
            methodLabel: paymentMethodLabel(payment, kind),
          })
        }
      >
        Submit my application
      </PrimaryButton>
    </div>
  )
}
