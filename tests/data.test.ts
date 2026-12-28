import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { dorkId } from "@/lib/dorks/items"
import type { Dork } from "@/lib/dorks/types"
import { dorkSchema } from "@/lib/dorks/validate"

const files = readdirSync("data/dorks").map((name) => ({
  name,
  dorks: JSON.parse(readFileSync(`data/dorks/${name}`, "utf8")) as Dork[],
}))

describe.each(files)("data/dorks/$name", ({ name, dorks }) => {
  it("has only valid dorks", () => {
    const problems = dorks.flatMap((dork) => {
      const result = dorkSchema.safeParse(dork)
      return result.success ? [] : [`${dork.query}: ${result.error.issues.map((i) => i.message).join("; ")}`]
    })
    expect(problems).toEqual([])
  })

  it("keeps each platform in its own file", () => {
    const expected = name === "programs.json" ? "web" : name.replace(".json", "")
    expect(dorks.filter((dork) => dork.platform !== expected)).toEqual([])
  })
})

it("has no duplicates across files", () => {
  const ids = files.flatMap(({ dorks }) => dorks.map((dork) => dorkId(dork).toLowerCase()))
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
})

it("has dorks for every topic button on the Bug Bounty Dorks page", () => {
  const page = readFileSync("app/bug-bounty-dorks/page.tsx", "utf8")
  const topics = [.../const TOPICS = \[([^\]]+)\]/.exec(page)![1].matchAll(/"([^"]+)"/g)].map(([, name]) => name)
  const programs = files.find(({ name }) => name === "programs.json")!.dorks
  const empty = topics.filter((topic) => programs.filter(({ description }) => description?.startsWith(`${topic}: `)).length < 5)
  expect(topics.length).toBeGreaterThan(5)
  expect(empty).toEqual([])
})
