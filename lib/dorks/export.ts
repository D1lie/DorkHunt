import { getSearchLink, type WebEngine } from "./platforms"
import { needsTarget, renderDork } from "./target"
import type { Dork, Target } from "./types"

export function toTxt(dorks: Dork[], target: Target | null): string {
  return dorks.map((dork) => renderDork(dork, target)).join("\n")
}

/** `url` is null while a dork still has placeholders to fill in. */
export function toJson(dorks: Dork[], target: Target | null, engine: WebEngine): string {
  const rows = dorks.map((dork) => {
    const query = renderDork(dork, target)
    return {
      dork: query,
      platform: dork.platform,
      category: dork.category,
      severity: dork.severity,
      url: needsTarget(dork, target) ? null : getSearchLink(query, dork.platform, engine).url,
    }
  })
  return JSON.stringify(rows, null, 2)
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function timestampedFilename(prefix: string, extension: string): string {
  return `${prefix}-${new Date().toISOString().split("T")[0]}.${extension}`
}
