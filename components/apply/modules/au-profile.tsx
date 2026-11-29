"use client"

import { useState } from "react"
import { PrimaryButton } from "@/components/apply/primitives"
import { Segmented } from "@/components/apply/segmented"
import { TextField } from "@/components/apply/text-field"
import { WhyWeAsk } from "@/components/apply/why-we-ask"
import { useApplication } from "@/lib/application/context"
import { cn } from "@/lib/utils"
import { COUNTRIES, SelectField, YES_NO } from "./au"
import type { ModuleProps } from "./types"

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

export function EducationModule({ onComplete }: ModuleProps) {
  const [atSchool, setAtSchool] = useState<string>()
  const [schoolLevel, setSchoolLevel] = useState("")
  const [schoolYear, setSchoolYear] = useState("")
  const [quals, setQuals] = useState<string[]>([])
  const attended = schoolLevel !== NEVER_ATTENDED
  const ready = !!atSchool && !!schoolLevel && (!attended || isYear(schoolYear)) && quals.length > 0

  function toggleQual(q: string) {
    setQuals((current) => {
      if (q === NO_QUALIFICATION) return current.includes(q) ? [] : [q]
      const rest = current.filter((x) => x !== NO_QUALIFICATION)
      return rest.includes(q) ? rest.filter((x) => x !== q) : [...rest, q]
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <Segmented label="Are you still at school?" options={YES_NO} value={atSchool} onChange={setAtSchool} />
      <SelectField
        id="education-school-level"
        label="Highest school level you completed"
        value={schoolLevel}
        onChange={setSchoolLevel}
        options={SCHOOL_LEVELS}
      />
      {attended && (
        <TextField
          label="Year you completed it"
          value={schoolYear}
          onChange={(v) => setSchoolYear(v.replace(/\D/g, "").slice(0, 4))}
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
            const active = quals.includes(q)
            return (
              <button
                key={q}
                type="button"
                aria-pressed={active}
                onClick={() => toggleQual(q)}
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
      <WhyWeAsk>
        {
          "It tells us where you're starting from and whether earlier study could count as credit. It's also part of what we report to the government."
        }
      </WhyWeAsk>
      <PrimaryButton
        disabled={!ready}
        onClick={() =>
          onComplete("done", {
            atSchool: atSchool ?? "",
            schoolLevel,
            schoolYear: attended ? schoolYear : "",
            qualifications: quals.join(", "),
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

export function WorkGoalsModule({ onComplete }: ModuleProps) {
  const [employment, setEmployment] = useState("")
  const [occupation, setOccupation] = useState("")
  const [studyReason, setStudyReason] = useState("")

  return (
    <div className="flex flex-col gap-6">
      <SelectField
        id="work-employment"
        label="Employment status"
        value={employment}
        onChange={setEmployment}
        options={EMPLOYMENT}
      />
      <TextField
        label="Occupation"
        value={occupation}
        onChange={setOccupation}
        autoComplete="organization-title"
        helper="Leave this blank if you're not working."
      />
      <SelectField
        id="work-reason"
        label="Main reason for studying"
        value={studyReason}
        onChange={setStudyReason}
        options={STUDY_REASONS}
      />
      <WhyWeAsk>
        {
          "So your advisor knows what you're working towards. It's also part of what we report to the government."
        }
      </WhyWeAsk>
      <PrimaryButton
        disabled={!employment || !studyReason}
        onClick={() => onComplete("done", { employment, occupation: occupation.trim(), studyReason })}
      >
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

export function AboutYouModule({ onComplete }: ModuleProps) {
  const { app, dispatch } = useApplication()
  const [countryOfBirth, setCountryOfBirth] = useState(app.moduleData.usi?.countryOfBirth ?? "")
  const [citizenship, setCitizenship] = useState(
    app.citizenship && CITIZENSHIP.includes(app.citizenship) ? app.citizenship : "",
  )
  const [indigenous, setIndigenous] = useState<string>()
  const [otherLanguage, setOtherLanguage] = useState<string>()
  const [language, setLanguage] = useState("")
  const [englishLevel, setEnglishLevel] = useState<string>()
  const speaksOtherLanguage = otherLanguage === "Yes"

  const ready =
    !!countryOfBirth &&
    !!citizenship &&
    !!indigenous &&
    !!otherLanguage &&
    (!speaksOtherLanguage || !!language.trim()) &&
    !!englishLevel

  function finish() {
    dispatch({ type: "SET_FIELDS", fields: { citizenship } })
    onComplete("done", {
      countryOfBirth,
      citizenship,
      indigenous: indigenous ?? "",
      otherLanguage: otherLanguage ?? "",
      language: speaksOtherLanguage ? language.trim() : "",
      englishLevel: englishLevel ?? "",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <SelectField
        id="about-country"
        label="Country of birth"
        value={countryOfBirth}
        onChange={setCountryOfBirth}
        options={COUNTRIES}
      />
      <SelectField
        id="about-citizenship"
        label="Citizenship status"
        value={citizenship}
        onChange={setCitizenship}
        options={CITIZENSHIP}
      />
      <Segmented
        label="Are you of Aboriginal or Torres Strait Islander origin?"
        options={["No", "Aboriginal", "Torres Strait Islander", "Both"]}
        value={indigenous}
        onChange={setIndigenous}
      />
      <Segmented
        label="Do you speak a language other than English at home?"
        options={YES_NO}
        value={otherLanguage}
        onChange={setOtherLanguage}
      />
      {speaksOtherLanguage && (
        <TextField label="Which language?" value={language} onChange={setLanguage} autoComplete="off" />
      )}
      <Segmented
        label="How well do you speak English?"
        options={["Very well", "Well", "Not well", "Not at all"]}
        value={englishLevel}
        onChange={setEnglishLevel}
      />
      <PrimaryButton disabled={!ready} onClick={finish}>
        Next
      </PrimaryButton>
    </div>
  )
}
