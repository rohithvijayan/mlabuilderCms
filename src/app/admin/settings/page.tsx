"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, ExternalLink, Globe, Layout, ShieldCheck } from "lucide-react"
import { exportSite } from "@/app/actions/export"

export default function SettingsPage() {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
        const base64 = await exportSite("current-mla-id")
        const link = document.createElement("a")
        link.href = `data:application/zip;base64,${base64}`
        link.download = "mla-site-bundle.zip"
        link.click()
    } catch (error) {
        console.error("Export failed", error)
    } finally {
        setExporting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" /> Publishing & Export
          </CardTitle>
          <CardDescription>
            Download your standalone website bundle or preview the live version.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <Button 
            className="flex-1 h-24 text-lg font-bold gap-3" 
            onClick={handleExport}
            disabled={exporting}
          >
            <Download className="h-6 w-6" />
            {exporting ? "Generating ZIP..." : "Download Website ZIP"}
          </Button>
          <Button variant="outline" className="flex-1 h-24 text-lg font-bold gap-3" asChild>
            <a href="/preview/current-mla-id" target="_blank">
                <ExternalLink className="h-6 w-6" />
                Live Preview
            </a>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
         <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <Layout className="h-4 w-4" /> Selected Template
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="aspect-video bg-muted rounded-lg border mb-4 flex items-center justify-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Cinematic Dark Preview
                </div>
                <Button variant="outline" className="w-full" size="sm">Change Template</Button>
            </CardContent>
         </Card>
         <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> Platform Access
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">Manage who can edit this MLA's data.</p>
                <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-8 w-8 rounded-full bg-primary/10 border-2 border-background flex items-center justify-center text-[10px] font-bold">
                            U{i}
                        </div>
                    ))}
                </div>
                <Button variant="outline" className="w-full" size="sm">Manage Staff</Button>
            </CardContent>
         </Card>
      </div>
    </div>
  )
}
