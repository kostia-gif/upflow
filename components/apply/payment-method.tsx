"use client"

import Image from "next/image"
import { CreditCard, type LucideIcon } from "lucide-react"
import { TextField } from "@/components/apply/text-field"
import { cn } from "@/lib/utils"

export type PaymentMethodId = "apple-pay" | "google-pay" | "card"

export type PaymentMethodState = {
  method?: PaymentMethodId
  card: { number: string; expiry: string; cvc: string; name: string }
}

export const emptyPaymentMethod: PaymentMethodState = {
  card: { number: "", expiry: "", cvc: "", name: "" },
}

const WALLETS = {
  "apple-pay": { name: "Apple Pay", logo: "/payments/apple-pay.svg" },
  "google-pay": { name: "Google Pay", logo: "/payments/google-pay.svg" },
} as const

type WalletId = keyof typeof WALLETS

/** Nothing typed into the card form is kept; the prototype always shows this. */
const MOCK_CARD_LAST_FOUR = "4242"

/** Prototype stand-in for a decline: a card number ending in these digits doesn't go through. */
export const DECLINED_CARD_ENDING = "0002"

export function isWallet(method: PaymentMethodId | undefined): method is WalletId {
  return method === "apple-pay" || method === "google-pay"
}

export function paymentMethodReady(state: PaymentMethodState) {
  if (isWallet(state.method)) return true
  return state.method === "card" && Object.values(state.card).every((v) => v.trim())
}

export function paymentMethodLabel(state: PaymentMethodState) {
  if (isWallet(state.method)) return WALLETS[state.method].name
  if (state.method === "card") return `Card ending ${MOCK_CARD_LAST_FOUR}`
  return ""
}

export function cardIsDeclined(state: PaymentMethodState) {
  return state.method === "card" && state.card.number.replace(/\D/g, "").endsWith(DECLINED_CARD_ENDING)
}

/** A typed card needs the cardholder's say-so; a wallet confirms that on the device. */
export function paymentAuthority(state: PaymentMethodState) {
  if (state.method !== "card") return undefined
  return { id: "card", label: "This is my card, or I have the cardholder's permission." }
}

type MethodOption = { id: PaymentMethodId; label: string; logo?: string; icon?: LucideIcon }

const OPTIONS: MethodOption[] = [
  { id: "apple-pay", label: WALLETS["apple-pay"].name, logo: WALLETS["apple-pay"].logo },
  { id: "google-pay", label: WALLETS["google-pay"].name, logo: WALLETS["google-pay"].logo },
  { id: "card", label: "Card", icon: CreditCard },
]

export function PaymentMethodPicker({
  value,
  onChange,
}: {
  value: PaymentMethodState
  onChange: (next: PaymentMethodState) => void
}) {
  const setCard = (key: keyof PaymentMethodState["card"]) => (v: string) =>
    onChange({ ...value, card: { ...value.card, [key]: v } })

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-3 gap-2">
        {OPTIONS.map(({ id, label, logo, icon: Icon }) => {
          const active = value.method === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange({ ...value, method: id })}
              className={cn(
                "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 bg-card px-2 py-3 text-center text-sm font-semibold leading-tight transition-colors",
                active ? "border-brand bg-brand-soft/40" : "border-border hover:border-foreground/30",
              )}
            >
              {logo && <Image src={logo} alt="" width={28} height={28} className="size-7 shrink-0" />}
              {Icon && <Icon className="size-7 shrink-0 text-foreground/70" aria-hidden />}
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
    </div>
  )
}
