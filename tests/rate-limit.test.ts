import { describe, expect, it } from "vitest"
import { getClientId, RateLimiter } from "@/lib/rate-limit"

describe("RateLimiter", () => {
  it("allows three requests a minute per client", () => {
    const limiter = new RateLimiter()
    expect([1, 2, 3, 4].map(() => limiter.check("a", 0).allowed)).toEqual([true, true, true, false])
    expect(limiter.check("b", 0).allowed).toBe(true)
    expect(limiter.check("a", 60_000).allowed).toBe(true)
  })

  it("stops everyone at the global limit", () => {
    const limiter = new RateLimiter()
    for (let i = 0; i < 35; i++) expect(limiter.check(`c${i}`, 0).allowed).toBe(true)
    expect(limiter.check("late", 0)).toMatchObject({ allowed: false, globalLimited: true })
    expect(limiter.check("late", 60_000).allowed).toBe(true)
  })
})

describe("getClientId", () => {
  it("ignores X-Forwarded-For, which visitors control", () =>
    expect(getClientId(new Headers({ "x-forwarded-for": "1.2.3.4" }), "")).toBe("shared"))

  it("uses the header the host sets", () =>
    expect(getClientId(new Headers({ "x-real": "1.2.3.4" }), "x-real")).toBe("1.2.3.4"))
})
