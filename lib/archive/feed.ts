import { PLATFORM_LABELS } from "@/lib/dorks/platforms"
import type { ArchiveEntry } from "./library"
import { ARCHIVE_SOURCES } from "./sources"

const escapeXml = (text: string) =>
  text
    // XML 1.0 does not allow these characters, even escaped.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

/** RSS with the newest dorks that scheduled updates found. */
export function toRss(dorks: ArchiveEntry[], siteUrl: string): string {
  const items = dorks
    .filter((dork) => dork.added)
    .slice(0, 100)
    .map((dork) => {
      const source = ARCHIVE_SOURCES.find(({ id }) => id === dork.origin)
      const details = [PLATFORM_LABELS[dork.platform], dork.category, dork.description].filter(Boolean).join(" · ")
      return `<item><title>${escapeXml(dork.query)}</title><link>${escapeXml(dork.ref ?? source?.url ?? siteUrl)}</link><guid isPermaLink="false">${escapeXml(`${dork.platform}:${dork.query}`)}</guid><pubDate>${new Date(`${dork.added}T00:00:00Z`).toUTCString()}</pubDate><description>${escapeXml(details)}</description></item>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>DorkHunt: new dorks</title><link>${escapeXml(siteUrl)}/archive</link><description>Dorks added to the DorkHunt archive by its automatic update.</description>${items.join("")}</channel></rss>
`
}
