import type { ComponentType } from "react"
import type { FlowId, ModuleId } from "@/lib/types"
import { AddressModule } from "./address"
import { SupportNeedsModule, UsiModule } from "./au"
import { AboutYouModule, EducationModule, WorkGoalsModule } from "./au-profile"
import { DeclarationsModule } from "./declarations"
import { GovernmentModule } from "./government"
import { IdentityModule } from "./identity"
import { DegreeModule, EntryStatementModule, WorkHistoryModule } from "./masters"
import { MastersFundingModule } from "./masters-funding"
import { MoneyModule } from "./money"
import { PayModule } from "./pay"
import { PlanModule } from "./plan"
import { DetailsModule, FurtherInfoModule, QuickPayModule } from "./quick-enrol"
import { SchoolRecordModule } from "./school-record"
import { SignModule } from "./sign"
import {
  CreditModule,
  KitModule,
  PlacementCheckModule,
  PortfolioModule,
  StatementModule,
  SupportPersonModule,
} from "./simple"
import { SubmitApplicationModule } from "./submit-application"
import type { ModuleProps } from "./types"

export const moduleComponents: Record<ModuleId, ComponentType<ModuleProps>> = {
  identity: IdentityModule,
  address: AddressModule,
  "school-record": SchoolRecordModule,
  government: GovernmentModule,
  money: MoneyModule,
  "support-person": SupportPersonModule,
  credit: CreditModule,
  statement: StatementModule,
  portfolio: PortfolioModule,
  "placement-check": PlacementCheckModule,
  kit: KitModule,
  sign: SignModule,
  usi: UsiModule,
  "support-needs": SupportNeedsModule,
  education: EducationModule,
  "work-goals": WorkGoalsModule,
  "about-you": AboutYouModule,
  degree: DegreeModule,
  "work-history": WorkHistoryModule,
  "entry-statement": EntryStatementModule,
  plan: PlanModule,
  declarations: DeclarationsModule,
  pay: PayModule,
  details: DetailsModule,
  "further-info": FurtherInfoModule,
}

/** Steps that share an id with Spine 1 but need their own screen in a given flow. */
const flowComponents: Partial<Record<FlowId, Partial<Record<ModuleId, ComponentType<ModuleProps>>>>> = {
  "online-apply-assess": {
    money: MastersFundingModule,
    sign: SubmitApplicationModule,
  },
  "online-three-step": {
    pay: QuickPayModule,
  },
}

export function moduleComponentFor(flow: FlowId, id: ModuleId): ComponentType<ModuleProps> {
  return flowComponents[flow]?.[id] ?? moduleComponents[id]
}
