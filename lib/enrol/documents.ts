export type DocumentBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }

export type LegalDocument = {
  id: string
  title: string
  /** When this version applies from, shown under the title. */
  effective?: string
  blocks: DocumentBlock[]
}

const p = (text: string): DocumentBlock => ({ kind: "paragraph", text })
const h = (text: string): DocumentBlock => ({ kind: "heading", text })
const list = (...items: string[]): DocumentBlock => ({ kind: "list", items })

/** Wording supplied by AIPC (VET Application Form Redevelopment, section 2). Reproduced as written. */
export const STUDENT_AGREEMENT: LegalDocument = {
  id: "student-agreement",
  title: "VET Student Agreement",
  blocks: [
    p(
      "By enrolling in a course with the Australian Institute of Professional Counsellors (AIPC), you agree to the following terms and conditions, whether you have read the terms and conditions or not.",
    ),
    p(
      "Upon submission of my enrolment, payment (or part thereof) of my tuition, and acceptance into the course by AIPC, AIPC will send me, or make available to me, the course material for my course. I understand that access to my course material is progressive, based on my progress through the course. I understand my rights and obligations as a student as outlined in the Student Handbook and this Student Agreement, that these may be updated from time to time and I will remain bound by the terms including any varied terms. The information I have provided in my course application is truthful and will be viewed by AIPC and/or its nominee only, in accordance with AIPC’s Privacy Notice. I accept the decision of AIPC regarding my initial application for enrolment and my ongoing enrolment as final.",
    ),
    p(
      "I acknowledge and understand that AIPC incurs initial and ongoing costs associated with my enrolment, whether I progress academically in my course or not. I agree to AIPC’s Course Cancellation Policy and agree that should I cancel from the course within 21 days of my enrolment, then I will receive a full refund of monies paid to AIPC in respect of my course enrolment. I understand that if I cancel from the course more than 21 days after my enrolment, but prior to three months after my enrolment date then I am liable for 50% of the total cost of the course. I further agree that if I discontinue my course three months or more after the date of my initial enrolment, I will be liable for the full cost of the course, irrespective of whether I have paid that due amount in tuition at the date of my cancellation, and irrespective of my academic progress in the course at the date of cancellation.",
    ),
    p(
      "I acknowledge and understand that I have a maximum of five (5) years from the date of enrolment to complete my AIPC course. At the conclusion of the five-year period, my enrolment will be deemed concluded and a Statement of Attainment will be issued for any units completed.",
    ),
    p(
      "I understand that should I wish to cancel my course at any time, I must submit my request to cancel by email to the nominated email address in the Course Cancellation Policy, outlined in the Student Handbook. I further agree that should my tuition fees become two or more months in arrears I am immediately liable for the full cost of my course enrolment.",
    ),
    p(
      "I acknowledge that I need to have access to a modern computer to undertake my studies, and the system should have a minimum of the following specifications:",
    ),
    list(
      "Windows 11 or later operating system",
      "Licensed version of Microsoft Office 2013 or later software programs",
      "Internet connection with a minimum of 1.5Mbps upload and download speeds.",
    ),
    p(
      "All Books, Workbooks, Readings, Assessments, Logos, Concepts, Videos, Documents and Recordings that are made available to me or received by me from AIPC are protected by copyright and I agree that I will not sell, reproduce, copy, loan or otherwise make available any item to any other person or institution.",
    ),
    p(
      "AIPC courses and programs are subject to changing accreditation and academic standards, and in particular AIPC’s courses that are subject to the jurisdiction of the ‘National Vocational Education and Training Regulator Act 2011’. I acknowledge that the course or program I am enrolled in may change from time to time due to academic and/or accreditation requirements and as a consequence of such changes there may be changes to the structure and or curriculum of the course.",
    ),
    p(
      "I understand that whilst my course does not have fixed semesters or assessment due dates (self-paced), it is my responsibility to reasonably progress in my course and complete my course within five (5) years of the start date. If for whatever reason my course curriculum changes, I will endeavor to complete the course within the teach out period. If I am unable to complete the course within the teach out period, and my period of enrolment exceeds the period in which I would be due a refund or the maximum time limit for the course (five years), I understand that I am ineligible for any refund.",
    ),
    p(
      "I understand that personal information provided by me will be used to either obtain and/or validate a Unique Student Identifier for me which is required to issue my certificate for the qualification and enables AIPC to report my progress and completion of the course. I also confirm that the personal information I have provided is true and correct and understand that the information will be reported to government authorities as required under RTO reporting arrangements. I acknowledge that if I have advised that I require assistance with Language, Literacy or Numeracy or that I have a disability or special need and require additional learning support, an AIPC Educational Adviser will contact me for an assessment and discussion of my requirements.",
    ),
    p(
      "I acknowledge that the relationship between AIPC and myself shall not constitute a relationship of partnership or joint venture or any other relationship where AIPC or agent of AIPC can be held responsible in any way for any actions or words made by me.",
    ),
    p(
      "Any usage of the Marks and the Name Australian Institute of Professional Counsellors, AIPC and any other goodwill established thereby shall ensure to the exclusive benefit of the owner of the Marks and Name. I will follow the policies of AIPC unless approval to do otherwise is received in writing. I will at all times respect the good name of AIPC and will maintain the highest possible standards of confidentiality, ethics and behaviour in all relevant practices concerning my clients and AIPC, and will at no time take any action or utter any words which might in any way damage AIPC or its Agents.",
    ),
  ],
}

/** Wording supplied by AIPC (VET Application Form Redevelopment, section 3). Reproduced as written. */
export const VET_PRIVACY_NOTICE: LegalDocument = {
  id: "vet-privacy-notice",
  title: "VET Data Privacy Notice",
  effective: "Effective 1 January 2027",
  blocks: [
    h("Why we collect your personal information"),
    p(
      "As a registered training organisation (RTO), we collect your personal information so we can process and manage your enrolment in a vocational education and training (VET) course with us.",
    ),
    p("We are unable to finalise your enrolment until we receive the information required to process it."),
    h("How we use your personal information"),
    p(
      "We use your personal information to enable us to deliver VET courses to you, and otherwise, as needed, to comply with our obligations as an RTO.",
    ),
    h("How we disclose your personal information"),
    p(
      "We may be required by law (under the National Vocational Education and Training Regulator Act 2011 (Cth) (NVETR Act)) to disclose the personal information we collect about you to the National Centre for Vocational Education Research Ltd (NCVER). NCVER is the National VET Data Custodian responsible for collecting, managing, analysing and communicating research and statistics about the Australian VET sector.",
    ),
    h("How the NCVER and other bodies handle your personal information"),
    p(
      "NCVER will collect, hold, use and disclose your personal information in accordance with the law, including the Privacy Act 1988 (Cth) (Privacy Act), the NVETR Act and the Student Identifiers Regulation 2014. NCVER may use and disclose your personal information for purposes that include populating authenticated VET transcripts; administration of VET; facilitation of statistics and research relating to education, including surveys and data linkage; and understanding the VET market.",
    ),
    p(
      "NCVER may disclose information to the Australian Government Department of Employment and Workplace Relations (DEWR), other relevant Commonwealth authorities, State and Territory authorities (other than registered training organisations) that deal with matters relating to VET and VET regulators for the purposes for which the legislation above permits.",
    ),
    p(
      "NCVER may also disclose personal information to persons engaged by NCVER to conduct research on NCVER’s behalf. NCVER does not intend to disclose your personal information to any overseas recipients.",
    ),
    p(
      "Data submitted through a VET data system may undergo validation and quality assurance checks, which involve checking the submitted data against data held in other information systems, for example, the Unique Student Identifier Registry or the Australian Business Register.",
    ),
    p(
      "For more information about how the NCVER will handle your personal information please refer to the NCVER’s Privacy Policy at www.ncver.edu.au/privacy.",
    ),
    p(
      "DEWR is authorised by law, including the Privacy Act and the NVETR Act, to collect, use and disclose your personal information to fulfil its functions and activities, including:",
    ),
    list(
      "administration of VET, such as program administration, regulation, monitoring and evaluation",
      "facilitation of statistics and research relating to education, including surveys and data linkage",
      "understanding how the VET market operates for policy, workforce planning and consumer information.",
    ),
    p(
      "DEWR may be authorised by law to share ‘public sector data’ with third parties, including under the Data Availability and Transparency Act 2022 (Cth) (DAT Act). ‘Public sector data’ is defined in the DAT Act to mean “data lawfully collected, created or held by or on behalf of a Commonwealth body…” and therefore includes any data collected by the department as part of performing VET related functions.",
    ),
    p(
      "For more information about how DEWR will handle your personal information, please refer to the DEWR VET Privacy Notice at https://www.dewr.gov.au/national-vet-data/vet-privacy-notice.",
    ),
    p(
      "If you cannot access the DEWR notice electronically, contact Student Services and we will provide a downloaded or hard copy.",
    ),
    h("Surveys"),
    p(
      "You may receive a student survey from a government department or an NCVER employee, agent, third-party contractor or another authorised agency. Please note you may opt out of the survey at the time of being contacted.",
    ),
    h("Contact information"),
    p("At any time, you may contact the Australian Institute of Professional Counsellors to:"),
    list(
      "request access to your personal information",
      "correct your personal information",
      "make a complaint about how your personal information has been handled",
      "ask a question about this Privacy Notice",
    ),
    p(
      "Contact Student Services at https://support.aipc.net.au or phone 1800 570 511. Formal privacy complaints follow the Complaints and Non-Academic Appeals Policy in the VET Student Handbook and may be emailed to vet.ss@aipc.net.au; confidential complaints may be sent to feedback@aipc.net.au.",
    ),
  ],
}
