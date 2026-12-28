import { NextResponse } from "next/server"
import { PROGRAM_DORKS } from "@/lib/dorks/library"

export const dynamic = "force-static"

export function GET() {
  return NextResponse.json({ dorks: PROGRAM_DORKS, count: PROGRAM_DORKS.length })
}
