"use client"

import { PrimaryButton } from "@/components/apply/primitives"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { LegalDocument } from "@/lib/enrol/documents"

/** Shows a document in full over the form, so it can be read before it is accepted. */
export function DocumentSheet({
  document,
  open,
  onOpenChange,
  onAccept,
}: {
  document: LegalDocument
  open: boolean
  onOpenChange: (open: boolean) => void
  onAccept: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[88svh] w-full max-w-[480px] gap-0 rounded-t-3xl">
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-heading text-lg font-semibold">{document.title}</SheetTitle>
          {document.effective && <SheetDescription>{document.effective}</SheetDescription>}
        </SheetHeader>
        <div
          tabIndex={0}
          role="region"
          aria-label={document.title}
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 text-sm leading-relaxed focus-visible:outline-none"
        >
          {document.blocks.map((block, i) => {
            if (block.kind === "heading") {
              return (
                <h3 key={i} className="pt-2 text-sm font-semibold text-foreground">
                  {block.text}
                </h3>
              )
            }
            if (block.kind === "list") {
              return (
                <ul key={i} className="flex list-disc flex-col gap-1 pl-5 text-foreground/80">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )
            }
            return (
              <p key={i} className="text-pretty break-words text-foreground/80">
                {block.text}
              </p>
            )
          })}
        </div>
        <SheetFooter className="border-t border-border">
          <PrimaryButton arrow={false} onClick={onAccept}>
            I&apos;ve read this and accept
          </PrimaryButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
