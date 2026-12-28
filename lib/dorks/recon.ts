export interface ReconLink {
  label: string
  finds: string
  url: string
}

const cdx = (domain: string, filter = "") =>
  `https://web.archive.org/cdx/search/cdx?url=*.${domain}&output=text&fl=original&collapse=urlkey${filter}&limit=5000`

/** Archives and indexes that search engines miss. None of these send a request to the target. */
export function reconLinks(domain: string): ReconLink[] {
  return [
    { label: "Archived URLs", finds: "Every page the Wayback Machine knows, including removed ones", url: cdx(domain) },
    {
      label: "Archived scripts",
      finds: "Old JavaScript files, which often name endpoints and keys",
      url: cdx(domain, `&filter=original:${encodeURIComponent(".*\\.js(\\?.*)?$")}`),
    },
    {
      label: "Archived files",
      finds: "Backups, configs, documents and database files",
      url: cdx(
        domain,
        `&filter=original:${encodeURIComponent(".*\\.(bak|old|zip|gz|tar|sql|env|log|conf|config|ini|yml|yaml|json|xml|pdf|xlsx?|docx?|csv)(\\?.*)?$")}`
      ),
    },
    { label: "Certificates", finds: "Subdomains named in TLS certificates", url: `https://crt.sh/?q=%25.${domain}` },
    { label: "VirusTotal", finds: "Subdomains, addresses and related files", url: `https://www.virustotal.com/gui/domain/${domain}/relations` },
    { label: "OTX", finds: "Passive DNS and known URLs", url: `https://otx.alienvault.com/indicator/domain/${domain}` },
    { label: "grep.app", finds: "Public code that mentions the domain", url: `https://grep.app/search?q=${domain}` },
  ]
}
