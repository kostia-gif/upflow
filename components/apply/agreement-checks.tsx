"use client"

import { Checkbox } from "@/components/ui/checkbox"

export type Agreement = { id: string; label: string }

export function allAgreed(items: Agreement[], checked: Record<string, boolean>) {
  return items.every((item) => checked[item.id])
}

export function AgreementChecks({
  items,
  checked,
  onChange,
}: {
  items: Agreement[]
  checked: Record<string, boolean>
  onChange: (next: Record<string, boolean>) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <label key={item.id} className="flex items-start gap-3 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
          <Checkbox
            checked={!!checked[item.id]}
            onCheckedChange={(v) => onChange({ ...checked, [item.id]: v === true })}
            className="mt-0.5"
          />
          <span>{item.label}</span>
        </label>
      ))}
    </div>
  )
}
