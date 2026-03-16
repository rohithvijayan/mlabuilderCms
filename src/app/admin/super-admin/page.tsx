"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useUserRole } from "@/hooks/useUserRole"
import { ShieldCheck, Users, Globe, Activity } from "lucide-react"

export default function SuperAdminPage() {
  const supabase = createClient()
  const { role, loading: roleLoading } = useUserRole()
  const [mlas, setMlas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAllMlas() {
      const { data } = await supabase
        .from("mla")
        .select(`
          *,
          mla_staff (
            count
          )
        `)
      if (data) setMlas(data)
      setLoading(false)
    }

    if (role === "SUPER_ADMIN") {
      fetchAllMlas()
    } else if (role !== null) {
      setLoading(false)
    }
  }, [role])

  const toggleStatus = async (id: string, current: boolean) => {
    const { error } = await supabase
      .from("mla")
      .update({ is_active: !current })
      .eq("id", id)

    if (error) {
      alert("Error: " + error.message)
    } else {
      setMlas(mlas.map(m => m.id === id ? { ...m, is_active: !current } : m))
    }
  }

  if (roleLoading || loading) return <div className="p-8 text-center animate-pulse text-muted-foreground uppercase tracking-widest font-black">Validating Global Access...</div>
  
  if (role !== "SUPER_ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <ShieldCheck className="h-16 w-16 text-destructive" />
        <h1 className="text-2xl font-bold uppercase tracking-tighter">ACCESS DENIED</h1>
        <p className="text-muted-foreground text-center max-w-md">
          This restricted system area is for Platform Administrators only.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard icon={Globe} title="Live Sites" value={mlas.filter(m => m.is_active).length.toString()} />
        <StatsCard icon={Users} title="MLAs" value={mlas.length.toString()} />
        <StatsCard icon={Activity} title="Drafts" value={mlas.filter(m => !m.is_active).length.toString()} />
        <StatsCard icon={ShieldCheck} title="System" value="OK" />
      </div>

      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle>Global Representative Management</CardTitle>
          <CardDescription>Authorize or deactivate constituency platforms globally.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Constituency</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Launch Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mlas.map(mla => (
                <TableRow key={mla.id}>
                  <TableCell className="font-bold">{mla.name || "N/A"}</TableCell>
                  <TableCell>{mla.constituency}</TableCell>
                  <TableCell>
                    <Badge variant={mla.is_active ? "default" : "secondary"}>
                      {mla.is_active ? "LIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(mla.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      variant={mla.is_active ? "outline" : "default"}
                      onClick={() => toggleStatus(mla.id, mla.is_active)}
                    >
                      {mla.is_active ? "Deactivate" : "Go Live"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function StatsCard({ icon: Icon, title, value }: { icon: any, title: string, value: string }) {
  return (
    <Card className="bg-primary/5 border-primary/10">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl text-primary">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
            <p className="text-2xl font-black italic">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
