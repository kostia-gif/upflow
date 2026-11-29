"use client"

import Image from "next/image"
import { CreditCard, Landmark, type LucideIcon } from "lucide-react"
import { TextField } from "@/components/apply/text-field"
import type { TransferDetails } from "@/lib/enrol/pricing"
import { cn } from "@/lib/utils"

export type PaymentMethodId = "apple-pay" | "google-pay" | "card" | "bank"

/** For the bank option, instalments are a direct debit and a one-off payment is a transfer. */
export type PaymentKind = "instalments" | "one-off"

export type PaymentMethodState = {
  method?: PaymentMethodId
  card: { number: string; expiry: string; cvc: string; name: string }
  bank: { name: string; bsb: string; account: string }
}

export const emptyPaymentMethod: PaymentMethodState = {
  card: { number: "", expiry: "", cvc: "", name: "" },
  bank: { name: "", bsb: "", account: "" },
}

const WALLETS = {
  "apple-pay": { name: "Apple Pay", logo: "/payments/apple-pay.svg" },
  "google-pay": { name: "Google Pay", logo: "/payments/google-pay.svg" },
} as const

type WalletId = keyof typeof WALLETS

/** Nothing typed into the card form is kept; the prototype always shows this. */
const MOCK_CARD_LAST_FOUR = "4242"

export function isWallet(method: PaymentMethodId | undefined): method is WalletId {
  return method === "apple-pay" || method === "google-pay"
}

export function isDirectDebit(state: PaymentMethodState, kind: PaymentKind) {
  return state.method === "bank" && kind === "instalments"
}

export function isBankTransfer(state: PaymentMethodState, kind: PaymentKind) {
  return state.method === "bank" && kind === "one-off"
}

export function paymentMethodReady(state: PaymentMethodState, kind: PaymentKind) {
  if (isWallet(state.method) || isBankTransfer(state, kind)) return true
  if (state.method === "card") return Object.values(state.card).every((v) => v.trim())
  if (state.method === "bank") return Object.values(state.bank).every((v) => v.trim())
  return false
}

export function paymentMethodLabel(state: PaymentMethodState, kind: PaymentKind) {
  if (isWallet(state.method)) return WALLETS[state.method].name
  if (state.method === "card") return `Card ending ${MOCK_CARD_LAST_FOUR}`
  if (isDirectDebit(state, kind)) return "Direct debit from your bank account"
  if (isBankTransfer(state, kind)) return "Bank transfer or PayID"
  return ""
}

/** The permission the payer gives for the chosen method, if it needs one. */
export function paymentAuthority(state: PaymentMethodState, kind: PaymentKind, payee: string) {
  if (!state.method || isBankTransfer(state, kind)) return undefined
  if (isDirectDebit(state, kind)) {
    return {
      id: "debit",
      label: `This is my account, and I authorise ${payee} to debit it for each payment on my plan.`,
    }
  }
  return { id: "card", label: "This is my card, or I have the cardholder's permission." }
}

type MethodOption = { id: PaymentMethodId; label: string; logo?: string; icon?: LucideIcon }

export function PaymentMethodPicker({
  kind,
  value,
  onChange,
  transfer,
}: {
  kind: PaymentKind
  value: PaymentMethodState
  onChange: (next: PaymentMethodState) => void
  /** Where to send a one-off transfer. Leave out when the details are sent later. */
  transfer?: TransferDetails
}) {
  const options: MethodOption[] = [
    { id: "apple-pay", label: WALLETS["apple-pay"].name, logo: WALLETS["apple-pay"].logo },
    { id: "google-pay", label: WALLETS["google-pay"].name, logo: WALLETS["google-pay"].logo },
    { id: "card", label: "Card", icon: CreditCard },
    { id: "bank", label: kind === "instalments" ? "Bank account" : "Bank transfer or PayID", icon: Landmark },
  ]
  const setCard = (key: keyof PaymentMethodState["card"]) => (v: string) =>
    onChange({ ...value, card: { ...value.card, [key]: v } })
  const setBank = (key: keyof PaymentMethodState["bank"]) => (v: string) =>
    onChange({ ...value, bank: { ...value.bank, [key]: v } })

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="How do you want to pay?" className="grid grid-cols-2 gap-2">
        {options.map(({ id, label, logo, icon: Icon }) => {
          const active = value.method === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange({ ...value, method: id })}
              className={cn(
                "flex min-h-14 items-center gap-2.5 rounded-2xl border-2 bg-card px-3 py-2 text-left text-sm font-semibold leading-tight transition-colors",
                active ? "border-brand bg-brand-soft/40" : "border-border hover:border-foreground/30",
              )}
            >
              {logo && <Image src={logo} alt="" width={28} height={28} className="size-7 shrink-0" />}
              {Icon && <Icon className="size-5 shrink-0 text-foreground/70" aria-hidden />}
              <span className="text-pretty">{label}</span>
            </button>
          )
        })}
      </div>

      {isWallet(value.method) && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          You&apos;ll confirm with {WALLETS[value.method].name} when you tap the button below.
        </p>
      )}

      {value.method === "card" && (
        <div className="flex flex-col gap-4">
          <TextField
            label="Card number"
            value={value.card.number}
            onChange={setCard("number")}
            inputMode="numeric"
            autoComplete="off"
            placeholder="1234 1234 1234 1234"
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Expiry"
              value={value.card.expiry}
              onChange={setCard("expiry")}
              inputMode="numeric"
              autoComplete="off"
              placeholder="MM / YY"
            />
            <TextField
              label="CVC"
              value={value.card.cvc}
              onChange={setCard("cvc")}
              inputMode="numeric"
              autoComplete="off"
              placeholder="123"
            />
          </div>
          <TextField label="Name on card" value={value.card.name} onChange={setCard("name")} autoComplete="off" />
        </div>
      )}

      {isDirectDebit(value, kind) && (
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Each payment comes straight from your bank account by direct debit. Unlike a card it doesn&apos;t expire,
            so a payment isn&apos;t missed when a card is replaced.
          </p>
          <TextField label="Account name" value={value.bank.name} onChange={setBank("name")} autoComplete="off" />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="BSB"
              value={value.bank.bsb}
              onChange={setBank("bsb")}
              inputMode="numeric"
              autoComplete="off"
              placeholder="000-000"
            />
            <TextField
              label="Account number"
              value={value.bank.account}
              onChange={setBank("account")}
              inputMode="numeric"
              autoComplete="off"
            />
          </div>
        </div>
      )}

      {isBankTransfer(value, kind) &&
        (transfer ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
            <p>
              Send the payment from your banking app after you enrol. A bank transfer isn&apos;t caught by daily card
              limits, and PayID payments usually arrive within minutes.
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">PayID</dt>
              <dd className="font-medium">{transfer.payId}</dd>
              <dt className="text-muted-foreground">Account name</dt>
              <dd className="font-medium">{transfer.accountName}</dd>
              <dt className="text-muted-foreground">BSB</dt>
              <dd className="font-medium">{transfer.bsb}</dd>
              <dt className="text-muted-foreground">Account</dt>
              <dd className="font-medium">{transfer.account}</dd>
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="font-medium">{transfer.reference}</dd>
            </dl>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            We&apos;ll send you the PayID and account details after your call. A bank transfer isn&apos;t caught by
            daily card limits.
          </p>
        ))}
    </div>
  )
}
