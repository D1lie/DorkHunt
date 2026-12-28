import { readFileSync } from "node:fs"
import { join } from "node:path"
import { NextResponse } from "next/server"
import type { ProgramData } from "@/lib/programs/scope"

export const dynamic = "force-static"

export function GET() {
  const file = join(process.cwd(), "data", "programs", "programs.json")
  return NextResponse.json(JSON.parse(readFileSync(file, "utf8")) as ProgramData)
}
