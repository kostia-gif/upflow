"use client"

import { useState } from "react"
import { PrimaryButton } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { WhyWeAsk } from "@/components/apply/why-we-ask"
import { useApplication } from "@/lib/application/context"
import type { Application } from "@/lib/types"
import { cn } from "@/lib/utils"
import { COUNTRIES, SelectField, YES_NO } from "./au"
import type { ModuleProps } from "./types"

type FieldsProps<T> = { value: T; onChange: (next: T) => void }

const SCHOOL_LEVELS = ["Year 12", "Year 11", "Year 10", "Year 9", "Year 8 or below", "Never attended"]

const NEVER_ATTENDED = "Never attended"

const NO_QUALIFICATION = "None of these"

const QUALIFICATIONS = [
  "Bachelor or higher",
  "Advanced Diploma or Associate Degree",
  "Diploma",
  "Certificate IV",
  "Certificate III",
  "Certificate II",
  "Certificate I",
  NO_QUALIFICATION,
]

const isYear = (v: string) => /^(19|20)\d{2}$/.test(v)

export type EducationAnswers = { atSchool: string; schoolLevel: string; schoolYear: string; qualifications: string[] }

export const emptyEducation: EducationAnswers = { atSchool: "", schoolLevel: "", schoolYear: "", qualifications: [] }

const attendedSchool = (v: EducationAnswers) => v.schoolLevel !== NEVER_ATTENDED

export function educationComplete(v: EducationAnswers) {
  return !!v.atSchool && !!v.schoolLevel && (!attendedSchool(v) || isYear(v.schoolYear)) && v.qualifications.length > 0
}

export function educationData(v: EducationAnswers): Record<string, string> {
  return {
    atSchool: v.atSchool,
    schoolLevel: v.schoolLevel,
    schoolYear: attendedSchool(v) ? v.schoolYear : "",
    qualifications: v.qualifications.join(", "),
  }
}

export function EducationFields({ value, onChange }: FieldsProps<EducationAnswers>) {
  function toggleQualification(q: string) {
    const current = value.qualifications
    const rest = current.filter((x) => x !== NO_QUALIFICATION)
    const next =
      q === NO_QUALIFICATION
        ? current.includes(q)
          ? []
          : [q]
        : rest.includes(q)
          ? rest.filter((x) => x !== q)
          : [...rest, q]
    onChange({ ...value, qualifications: next })
  }

  return (
    <>
      <Segmented
        label="Are you still at school?"
        options={YES_NO}
        value={value.atSchool || undefined}
        onChange={(atSchool) => onChange({ ...value, atSchool })}
      />
      <SelectField
        id="education-school-level"
        label="Highest school level you completed"
        value={value.schoolLevel}
        onChange={(schoolLevel) => onChange({ ...value, schoolLevel })}
        options={SCHOOL_LEVELS}
      />
      {attendedSchool(value) && (
        <TextField
          label="Year you completed it"
          value={value.schoolYear}
          onChange={(v) => onChange({ ...value, schoolYear: v.replace(/\D/g, "").slice(0, 4) })}
          inputMode="numeric"
          maxLength={4}
          placeholder="e.g. 2012"
          autoComplete="off"
          validate={(v) => (isYear(v) ? null : "Enter a four-digit year")}
        />
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Qualifications you&apos;ve already finished</legend>
        <p className="text-sm text-muted-foreground">Pick all that apply.</p>
        <div className="flex flex-wrap gap-2">
          {QUALIFICATIONS.map((q) => {
            const active = value.qualifications.includes(q)
            return (
              <button
                key={q}
                type="button"
                aria-pressed={active}
                onClick={() => toggleQualification(q)}
                className={cn(
                  "min-h-11 rounded-full border-2 px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border text-foreground/80 hover:border-foreground/30",
                )}
              >
                {q}
              </button>
            )
          })}
        </div>
      </fieldset>
    </>
  )
}

export function EducationModule({ onComplete }: ModuleProps) {
  const [answers, setAnswers] = useState(emptyEducation)
  return (
    <div className="flex flex-col gap-6">
      <EducationFields value={answers} onChange={setAnswers} />
      <WhyWeAsk>
        {
          "It tells us where you're starting from and whether earlier study could count as credit. It's also part of what we report to the government."
        }
      </WhyWeAsk>
      <PrimaryButton disabled={!educationComplete(answers)} onClick={() => onComplete("done", educationData(answers))}>
        Next
      </PrimaryButton>
    </div>
  )
}

const EMPLOYMENT = [
  "Full-time employee",
  "Part-time employee",
  "Self-employed not employing others",
  "Self-employed employing others",
  "Unemployed seeking work",
  "Not employed and not seeking work",
]

const STUDY_REASONS = [
  "To get a job",
  "To get a better job or promotion",
  "To start my own business",
  "To try a different career",
  "Extra skills for my current job",
  "It's a requirement of my job",
  "To get into another course",
  "Skills for community or volunteer work",
  "Personal interest",
  "Other",
]

export type WorkAnswers = { employment: string; occupation: string; studyReason: string }

export const emptyWork: WorkAnswers = { employment: "", occupation: "", studyReason: "" }

export function workComplete(v: WorkAnswers) {
  return !!v.employment && !!v.studyReason
}

export function workData(v: WorkAnswers): Record<string, string> {
  return { employment: v.employment, occupation: v.occupation.trim(), studyReason: v.studyReason }
}

export function WorkFields({ value, onChange }: FieldsProps<WorkAnswers>) {
  return (
    <>
      <SelectField
        id="work-employment"
        label="Employment status"
        value={value.employment}
        onChange={(employment) => onChange({ ...value, employment })}
        options={EMPLOYMENT}
      />
      <TextField
        label="Occupation"
        value={value.occupation}
        onChange={(occupation) => onChange({ ...value, occupation })}
        autoComplete="organization-title"
        helper="Leave this blank if you're not working."
      />
      <SelectField
        id="work-reason"
        label="Main reason for studying"
        value={value.studyReason}
        onChange={(studyReason) => onChange({ ...value, studyReason })}
        options={STUDY_REASONS}
      />
    </>
  )
}

export function WorkGoalsModule({ onComplete }: ModuleProps) {
  const [answers, setAnswers] = useState(emptyWork)
  return (
    <div className="flex flex-col gap-6">
      <WorkFields value={answers} onChange={setAnswers} />
      <WhyWeAsk>
        {
          "So your advisor knows what you're working towards. It's also part of what we report to the government."
        }
      </WhyWeAsk>
      <PrimaryButton disabled={!workComplete(answers)} onClick={() => onComplete("done", workData(answers))}>
        Next
      </PrimaryButton>
    </div>
  )
}

const CITIZENSHIP = [
  "Australian citizen",
  "New Zealand citizen",
  "Permanent resident",
  "Permanent humanitarian visa",
  "Temporary visa",
  "Other",
]

export type AboutYouAnswers = {
  countryOfBirth: string
  citizenship: string
  indigenous: string
  otherLanguage: string
  language: string
  englishLevel: string
}

/** Starts from anything already given elsewhere, so nobody answers twice. */
export function initialAboutYou(app: Application): AboutYouAnswers {
  return {
    countryOfBirth: app.moduleData.usi?.countryOfBirth ?? "",
    citizenship: app.citizenship && CITIZENSHIP.includes(app.citizenship) ? app.citizenship : "",
    indigenous: "",
    otherLanguage: "",
    language: "",
    englishLevel: "",
  }
}

const speaksOtherLanguage = (v: AboutYouAnswers) => v.otherLanguage === "Yes"

export function aboutYouComplete(v: AboutYouAnswers) {
  return (
    !!v.countryOfBirth &&
    !!v.citizenship &&
    !!v.indigenous &&
    !!v.otherLanguage &&
    (!speaksOtherLanguage(v) || !!v.language.trim()) &&
    !!v.englishLevel
  )
}

export function aboutYouData(v: AboutYouAnswers): Record<string, string> {
  return { ...v, language: speaksOtherLanguage(v) ? v.language.trim() : "" }
}

export function AboutYouFields({ value, onChange }: FieldsProps<AboutYouAnswers>) {
  return (
    <>
      <SelectField
        id="about-country"
        label="Country of birth"
        value={value.countryOfBirth}
        onChange={(countryOfBirth) => onChange({ ...value, countryOfBirth })}
        options={COUNTRIES}
      />
      <SelectField
        id="about-citizenship"
        label="Citizenship status"
        value={value.citizenship}
        onChange={(citizenship) => onChange({ ...value, citizenship })}
        options={CITIZENSHIP}
      />
      <Segmented
        label="Are you of Aboriginal or Torres Strait Islander origin?"
        options={["No", "Aboriginal", "Torres Strait Islander", "Both"]}
        value={value.indigenous || undefined}
        onChange={(indigenous) => onChange({ ...value, indigenous })}
      />
      <Segmented
        label="Do you speak a language other than English at home?"
        options={YES_NO}
        value={value.otherLanguage || undefined}
        onChange={(otherLanguage) => onChange({ ...value, otherLanguage })}
      />
      {speaksOtherLanguage(value) && (
        <TextField
          label="Which language?"
          value={value.language}
          onChange={(language) => onChange({ ...value, language })}
          autoComplete="off"
        />
      )}
      <Segmented
        label="How well do you speak English?"
        options={["Very well", "Well", "Not well", "Not at all"]}
        value={value.englishLevel || undefined}
        onChange={(englishLevel) => onChange({ ...value, englishLevel })}
      />
    </>
  )
}

export function AboutYouModule({ onComplete }: ModuleProps) {
  const { app, dispatch } = useApplication()
  const [answers, setAnswers] = useState(() => initialAboutYou(app))

  function finish() {
    dispatch({ type: "SET_FIELDS", fields: { citizenship: answers.citizenship } })
    onComplete("done", aboutYouData(answers))
  }

  return (
    <div className="flex flex-col gap-6">
      <AboutYouFields value={answers} onChange={setAnswers} />
      <PrimaryButton disabled={!aboutYouComplete(answers)} onClick={finish}>
        Next
      </PrimaryButton>
    </div>
  )
}
