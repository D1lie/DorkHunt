"use client"

import { Copy, FileJson, FileText } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { downloadFile, timestampedFilename, toJson, toTxt } from "@/lib/dorks/export"
import type { Dork, Target } from "@/lib/dorks/types"
import { useWebEngine } from "@/lib/storage"

interface ExportButtonsProps {
  dorks: Dork[]
  target?: Target | null
  filePrefix: string
}

export function ExportButtons({ dorks, target = null, filePrefix }: ExportButtonsProps) {
  const engine = useWebEngine()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(toTxt(dorks, target))
      toast.success(`Copied ${dorks.length} dorks`)
    } catch {
      toast.error("Failed to copy")
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleCopy}>
        <Copy className="mr-2 h-4 w-4" />
        Copy All
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => downloadFile(toTxt(dorks, target), timestampedFilename(filePrefix, "txt"), "text/plain")}
      >
        <FileText className="mr-2 h-4 w-4" />
        TXT
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => downloadFile(toJson(dorks, target, engine), timestampedFilename(filePrefix, "json"), "application/json")}
      >
        <FileJson className="mr-2 h-4 w-4" />
        JSON
      </Button>
    </>
  )
}
