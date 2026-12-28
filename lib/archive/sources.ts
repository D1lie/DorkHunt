export interface ArchiveSource {
  id: string
  name: string
  url: string
  license: string
}

/** Every collection the archive imports. Only add sources whose licence allows republishing. */
export const ARCHIVE_SOURCES: ArchiveSource[] = [
  {
    id: "taksec",
    name: "TakSec Google Dorks for Bug Bounty",
    url: "https://github.com/TakSec/google-dorks-bug-bounty",
    license: "MIT",
  },
  { id: "searchme", name: "searchme", url: "https://github.com/manojxshrestha/searchme", license: "MIT" },
  {
    id: "programs",
    name: "Bug Bounty Google Dorks",
    url: "https://github.com/theomkashyap/bug-bounty-google-dorks",
    license: "MIT",
  },
  {
    id: "github-dorks",
    name: "techgaun GitHub Dorks",
    url: "https://github.com/techgaun/github-dorks",
    license: "Apache-2.0",
  },
  { id: "proviesec", name: "Proviesec Google Dorks", url: "https://github.com/Proviesec/google-dorks", license: "CC-BY-4.0" },
  {
    id: "projectdiscovery",
    name: "ProjectDiscovery Awesome Search Queries",
    url: "https://github.com/projectdiscovery/awesome-search-queries",
    license: "MIT",
  },
  { id: "ghdb", name: "Google Hacking Database", url: "https://www.exploit-db.com/google-hacking-database", license: "GPL-2.0" },
]

