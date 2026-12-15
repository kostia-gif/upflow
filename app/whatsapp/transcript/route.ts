import { threadBrands } from "@/lib/config/brands"
import type { BrandId } from "@/lib/types"
import { journeyFor, threadCourse, type ReplyMode } from "@/lib/whatsapp/journey"
import type { Channel } from "@/lib/whatsapp/script"
import { buildTranscript } from "@/lib/whatsapp/transcript"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const brandParam = searchParams.get("brand")
  const brand: BrandId = brandParam && (threadBrands as string[]).includes(brandParam) ? (brandParam as BrandId) : threadBrands[0]
  const available = journeyFor(threadCourse(brand)).channels
  const channelParam = searchParams.get("channel")
  const requested: Channel[] = channelParam === "sms" ? ["sms"] : channelParam === "whatsapp" ? ["whatsapp"] : available
  const offered = requested.filter((c) => available.includes(c))
  const channels = offered.length > 0 ? offered : available
  const mode: ReplyMode = searchParams.get("mode") === "menu" ? "menu" : "ai"

  const body = channels.map((c) => buildTranscript(brand, c, mode)).join("\n\n\n")
  const suffix = `${channels.join("-and-")}-${mode}`

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${brand}-enrolment-chat-${suffix}.md"`,
      "Cache-Control": "no-store",
    },
  })
}
