import { ExternalLink } from "lucide-react"
import { reconLinks } from "@/lib/dorks/recon"

export function ReconLinks({ domain }: { domain: string }) {
  return (
    <details className="group rounded-lg border border-border bg-card">
      <summary className="cursor-pointer p-4 text-sm font-medium hover:text-primary">
        Look beyond search engines for {domain}
        <span className="ml-2 font-normal text-muted-foreground">Archives, certificates and passive DNS</span>
      </summary>
      <ul className="grid gap-2 border-t border-border p-4 sm:grid-cols-2">
        {reconLinks(domain).map(({ label, finds, url }) => (
          <li key={label}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block h-full rounded-md border border-border p-3 text-sm hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="flex items-center gap-1.5 font-medium">
                {label}
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </span>
              <span className="text-xs text-muted-foreground">{finds}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
