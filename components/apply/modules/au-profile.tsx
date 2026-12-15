"use client"

import { CircleCheck, UsersRound } from "lucide-react"
import { useState, type ReactNode } from "react"
import { PrimaryButton } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { WhyWeAsk } from "@/components/apply/why-we-ask"
import { useApplication } from "@/lib/application/context"
import { advisorWording } from "@/lib/application/advisor"
import { emptyExperience, entryOutcome, needsExperienceCheck } from "@/lib/enrol/entry"
import type { Application } from "@/lib/types"
import { cn } from "@/lib/utils"
import { COUNTRIES, SelectField, YES_NO } from "./au"
import type { ModuleProps } from "./types"

type FieldsProps<T> = { value: T; onChange: (next: T) => void }

/** Feedback on an answer: green when it's fine, a soft note when a person will follow up. Never a rejection. */
function OutcomeNote({ tone, children }: { tone: "good" | "review"; children: ReactNode }) {
  const good = tone === "good"
  const Icon = good ? CircleCheck : UsersRound
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed",
        good ? "bg-success-soft" : "bg-brand-soft",
      )}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", good ? "text-success" : "text-brand")} aria-hidden />
      <p>{children}</p>
    </div>
  )
}

const SCHOOL_LEVELS = ["Year 12", "Year 11", "Year 10", "Year 9", "Year 8 or below", "Never attended"]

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

export type EducationAnswers = { schoolLevel: string; qualifications: string[] }

export const emptyEducation: EducationAnswers = { schoolLevel: "", qualifications: [] }

export function educationComplete(v: EducationAnswers) {
  return !!v.schoolLevel && v.qualifications.length > 0
}

export function educationData(v: EducationAnswers): Record<string, string> {
  return { schoolLevel: v.schoolLevel, qualifications: v.qualifications.join(", ") }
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
      <SelectField
        id="education-school-level"
        label="Highest school level you completed"
        value={value.schoolLevel}
        onChange={(schoolLevel) => onChange({ ...value, schoolLevel })}
        options={SCHOOL_LEVELS}
      />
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
  const { course, rep } = useApplication()
  const [answers, setAnswers] = useState(emptyEducation)
  const [experience, setExperience] = useState(emptyExperience)
  const rule = course.entry
  const askExperience = !!rule && needsExperienceCheck(rule, answers.schoolLevel, answers.qualifications)
  const outcome = rule
    ? entryOutcome(rule, answers.schoolLevel, answers.qualifications, experience)
    : undefined
  const ready = educationComplete(answers) && (!rule || !!outcome)
  const advisor = advisorWording(rep).object

  const entryCheck = rule && (
    <>
      {askExperience && (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">
            That&apos;s fine. There&apos;s another way in: {rule.minWorkYears} or more years of work history, if
            you&apos;re {rule.minAge} or older.
          </p>
          <Segmented
            label={`Do you have ${rule.minWorkYears} or more years of work history?`}
            options={YES_NO}
            value={experience.workHistory || undefined}
            onChange={(workHistory) => setExperience((e) => ({ ...e, workHistory }))}
          />
          <Segmented
            label={`Are you ${rule.minAge} or older?`}
            options={YES_NO}
            value={experience.ofAge || undefined}
            onChange={(ofAge) => setExperience((e) => ({ ...e, ofAge }))}
          />
        </>
      )}
      {outcome === "met-school" && (
        <OutcomeNote tone="good">
          Looks good. {rule.schoolLevel} meets the entry requirement for the {course.shortTitle}.
        </OutcomeNote>
      )}
      {outcome === "met-qualification" && (
        <OutcomeNote tone="good">
          Looks good. The qualification you&apos;ve finished meets the entry requirement for the {course.shortTitle}.
        </OutcomeNote>
      )}
      {outcome === "met-experience" && (
        <OutcomeNote tone="good">
          Looks good. Your work history meets the entry requirement for the {course.shortTitle}.
        </OutcomeNote>
      )}
      {outcome === "review" && (
        <OutcomeNote tone="review">
          Thanks. The team will review this, and {advisor} will be in touch. You can keep going in the meantime.
        </OutcomeNote>
      )}
    </>
  )

  return (
    <div className="flex flex-col gap-6">
      <EducationFields value={answers} onChange={setAnswers} />
      {entryCheck}
      <WhyWeAsk>
        {
          "It tells us where you're starting from and whether earlier study could count as credit. It's also part of what we report to the government."
        }
      </WhyWeAsk>
      <PrimaryButton
        disabled={!ready}
        onClick={() =>
          onComplete(outcome === "review" ? "checking" : "done", {
            ...educationData(answers),
            entry: outcome ?? "",
            workHistory: askExperience ? experience.workHistory : "",
            ofAge: askExperience ? experience.ofAge : "",
          })
        }
      >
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

/** Long enough to be a sentence in the applicant's own words. */
const MIN_GOAL_CHARS = 10

export type WorkAnswers = { employment: string; occupation: string; studyReason: string; goal: string }

export const emptyWork: WorkAnswers = { employment: "", occupation: "", studyReason: "", goal: "" }

export function workComplete(v: WorkAnswers) {
  return !!v.employment && !!v.studyReason && v.goal.trim().length >= MIN_GOAL_CHARS
}

export function workData(v: WorkAnswers): Record<string, string> {
  return {
    employment: v.employment,
    occupation: v.occupation.trim(),
    studyReason: v.studyReason,
    goal: v.goal.trim(),
  }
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
      <div className="flex flex-col gap-1.5">
        <label htmlFor="work-goal" className="text-sm font-medium">
          In your own words, what do you want to get out of this course?
        </label>
        <textarea
          id="work-goal"
          value={value.goal}
          onChange={(e) => onChange({ ...value, goal: e.target.value })}
          rows={3}
          placeholder="A sentence or two is plenty"
          className="w-full rounded-2xl border border-input bg-background p-4 text-base leading-relaxed placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/20"
        />
      </div>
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
          "So our course advisors know what you're working towards. Your written answer also helps us check the course suits your reading and writing. Some of this is reported to the government."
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

const ENGLISH_LEVELS = ["Very well", "Well", "Not well", "Not at all"]

/** The course is taught in English, so anything below these gets a follow-up call rather than a block. */
const ENGLISH_LEVELS_ACCEPTED = ["Very well", "Well"]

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
    countryOfBirth: "",
    citizenship: app.citizenship && CITIZENSHIP.includes(app.citizenship) ? app.citizenship : "",
    indigenous: "",
    otherLanguage: "",
    language: "",
    englishLevel: "",
  }
}

const speaksOtherLanguage = (v: AboutYouAnswers) => v.otherLanguage === "Yes"

export function englishNeedsFollowUp(v: AboutYouAnswers) {
  return !!v.englishLevel && !ENGLISH_LEVELS_ACCEPTED.includes(v.englishLevel)
}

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
  return {
    ...v,
    language: speaksOtherLanguage(v) ? v.language.trim() : "",
    englishFollowUp: englishNeedsFollowUp(v) ? "yes" : "",
  }
}

export function AboutYouFields({ value, onChange }: FieldsProps<AboutYouAnswers>) {
  const { rep } = useApplication()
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
        options={ENGLISH_LEVELS}
        value={value.englishLevel || undefined}
        onChange={(englishLevel) => onChange({ ...value, englishLevel })}
      />
      {englishNeedsFollowUp(value) && (
        <OutcomeNote tone="review">
          Thanks for telling us. The course is taught and assessed in English, so {advisorWording(rep).object} will
          be in touch to talk through the support available. You can keep going in the meantime.
        </OutcomeNote>
      )}
    </>
  )
}

export function AboutYouModule({ onComplete }: ModuleProps) {
  const { app, dispatch } = useApplication()
  const [answers, setAnswers] = useState(() => initialAboutYou(app))

  function finish() {
    dispatch({ type: "SET_FIELDS", fields: { citizenship: answers.citizenship } })
    onComplete(englishNeedsFollowUp(answers) ? "checking" : "done", aboutYouData(answers))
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
