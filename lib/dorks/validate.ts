import { z } from "zod"
import { hasPlaceholder, stripLiterals } from "./target"
import { CATEGORIES, PLATFORMS, SCOPES, SEVERITIES, type Platform } from "./types"

// FOFA writes field="value" instead of operator:value.
const FOFA_FIELDS = new Set([
  "title", "body", "header", "app", "product", "category", "domain", "host", "ip", "port", "protocol", "base_protocol",
  "server", "banner", "cert", "cert.issuer.cn", "cert.issuer.org", "cert.subject.cn", "cert.subject.org", "icon_hash",
  "jarm", "country", "region", "city", "org", "asn", "os", "type", "status_code", "js_name", "js_md5", "fid",
])

const OPERATORS: Record<Exclude<Platform, "fofa">, Set<string>> = {
  web: new Set([
    "site", "inurl", "intitle", "intext", "filetype", "ext", "inanchor",
    "allinurl", "allintitle", "allintext", "before", "after",
  ]),
  // GitHub's current code search. filename: and extension: only exist in the legacy REST API.
  github: new Set(["repo", "org", "user", "enterprise", "language", "license", "path", "symbol", "content", "is"]),
  shodan: new Set([
    "all", "asn", "city", "country", "cpe", "device", "geo", "hash", "has_ipv6", "has_screenshot", "has_ssl",
    "has_vuln", "hostname", "ip", "isp", "link", "net", "org", "os", "port", "postal", "product", "region",
    "state", "version", "vuln", "http.component", "http.component_category", "http.favicon.hash", "http.html",
    "http.html_hash", "http.robots_hash", "http.securitytxt", "http.status", "http.title", "http.waf", "ssl",
    "ssl.alpn", "ssl.cert.alg", "ssl.cert.expired", "ssl.cert.fingerprint", "ssl.cert.issuer.cn",
    "ssl.cert.serial", "ssl.cert.subject.cn", "ssl.jarm", "ssl.version",
  ]),
  // The fields of urlscan's search reference that work without a paid plan.
  urlscan: new Set([
    "asn", "asnname", "country", "date", "domain", "filename", "files.filename", "files.mimetype", "hash", "ip",
    "page.apexdomain", "page.asn", "page.asnname", "page.country", "page.domain", "page.ip", "page.language",
    "page.mimetype", "page.ptr", "page.redirected", "page.server", "page.status", "page.title", "page.tlsissuer",
    "page.url", "server", "task.apexdomain", "task.domain", "task.method", "task.source", "task.tags", "task.url",
  ]),
}

/** Returns every syntax problem in a dork. An empty list means the platform can parse it. */
export function lintDork(query: string, platform: Platform): string[] {
  const problems: string[] = []
  if (!query.trim()) return ["query is empty"]
  if (/[\r\n]/.test(query)) problems.push("query spans several lines")
  if (/[\u2018\u2019\u201c\u201d]/.test(query)) problems.push("uses smart quotes")

  const structure = stripLiterals(query)
  if ((structure.match(/"/g)?.length ?? 0) % 2 !== 0) problems.push("unbalanced quotes")

  let depth = 0
  for (const char of structure) {
    if (char === "(") depth++
    if (char === ")") depth--
    if (depth < 0) break
  }
  if (depth !== 0) problems.push("unbalanced parentheses")

  if (platform === "fofa") {
    for (const [, field, value] of structure.matchAll(/(?:^|[\s(&|])([a-z][a-z_.]*)\s*(?:!=|\*=|={1,2})(\S?)/gi)) {
      if (!FOFA_FIELDS.has(field.toLowerCase())) problems.push(`unknown fofa field "${field}"`)
      else if (!value || value === ")") problems.push(`"${field}=" has no value`)
    }
  } else {
    for (const [, operator, next] of structure.matchAll(/(?:^|[\s(+\-|])([a-z][a-z_.]*):(\S?)/gi)) {
      if (!OPERATORS[platform].has(operator.toLowerCase())) problems.push(`unknown ${platform} operator "${operator}:"`)
      else if (!next || next === ")") problems.push(`"${operator}:" has no value`)
    }
  }

  const unknown = query.match(/\{(?!domain\}|org\}|keyword\})[a-z]+\}/i)
  if (unknown) problems.push(`unknown placeholder ${unknown[0]}`)
  return problems
}

export const dorkSchema = z
  .strictObject({
    query: z.string().max(500),
    platform: z.enum(PLATFORMS),
    category: z.enum(CATEGORIES),
    severity: z.enum(SEVERITIES),
    scope: z.enum(SCOPES),
    description: z.string().min(1).max(300).optional(),
  })
  .superRefine((dork, ctx) => {
    for (const message of lintDork(dork.query, dork.platform)) ctx.addIssue({ code: "custom", message, path: ["query"] })
    if (hasPlaceholder(dork.query) !== (dork.scope === "template")) {
      ctx.addIssue({ code: "custom", message: 'placeholders and scope "template" must be used together', path: ["scope"] })
    }
  })
