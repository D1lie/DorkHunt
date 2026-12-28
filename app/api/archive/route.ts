import { NextResponse } from "next/server"
import { loadArchive } from "@/lib/archive/library"

export const dynamic = "force-static"

export function GET() {
  return NextResponse.json(loadArchive())
}
