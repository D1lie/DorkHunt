import { NextResponse } from "next/server"
import { RECON_DORKS } from "@/lib/dorks/library"

export const dynamic = "force-static"

export function GET() {
  return NextResponse.json({ dorks: RECON_DORKS, count: RECON_DORKS.length })
}
