import { toRss } from "@/lib/archive/feed"
import { loadArchive } from "@/lib/archive/library"

export const dynamic = "force-static"

export function GET() {
  // Netlify sets URL to the site's main address during a build.
  const body = toRss(loadArchive().dorks, process.env.URL ?? "https://dorkhunt.netlify.app")
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
