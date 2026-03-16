"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { Plus, Upload, User, Palette } from "lucide-react"

export default function AdminDashboard() {
  const supabase = createClient()
  const [stats, setStats] = useState({
    projects: 0,
    gallery: 0,
    active: false,
    name: "Representative"
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // 1. Check if user is linked to an MLA
        const { data: mla } = await supabase
          .from("mla")
          .select("id, full_name, is_active")
          .eq("user_id", user.id)
          .single()

        if (mla) {
          const { count: pCount } = await supabase
            .from("projects")
            .select('*', { count: 'exact', head: true })
            .eq("mla_id", mla.id)

          const { count: gCount } = await supabase
            .from("gallery_items")
            .select('*', { count: 'exact', head: true })
            .eq("mla_id", mla.id)

          setStats({
            projects: pCount || 0,
            gallery: gCount || 0,
            active: mla.is_active,
            name: mla.full_name || "Representative"
          })
        } else {
            // 2. Check if user is a Super Admin
            const { data: profile } = await supabase
                .from("profiles")
                .select("is_super_admin")
                .eq("id", user.id)
                .single()
            
            if (profile?.is_super_admin) {
                setStats({
                    projects: 0,
                    gallery: 0,
                    active: true,
                    name: "Platform Administrator"
                })
            }
        }
      }
      setLoading(false)
    }
    fetchStats()
  }, [])

  if (loading) return <div className="p-8 text-center animate-pulse text-muted-foreground uppercase tracking-widest font-black">Syncing Core Data...</div>

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tighter uppercase italic">Welcome, {stats.name}</h2>
        <p className="text-muted-foreground">
            {stats.name === "Platform Administrator" 
                ? "You have global oversight of all organizations and system health." 
                : `Your platform is ${stats.active ? "LIVE" : "in DRAFT mode"}.`}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Projects" value={stats.projects.toString()} description="Live achievements" />
        <StatCard label="Gallery Items" value={stats.gallery.toString()} description="Media assets" />
        <StatCard label="Site Status" value={stats.active ? "ONLINE" : "OFFLINE"} description="Visibility toggle" />
        <StatCard label="Last Updated" value="TODAY" description="Real-time sync active" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 mt-8">
         <div className="rounded-xl border bg-card p-6 shadow-sm min-h-[300px] flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg mb-1 uppercase tracking-tight">Direct Access</h3>
              <p className="text-sm text-muted-foreground mb-6 text-balance">Frequently used administrative modules.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <QuickLink href="/admin/projects" icon={Plus} label="Add Project" color="bg-primary/10 text-primary" />
                <QuickLink href="/admin/gallery" icon={Upload} label="Gallery" color="bg-blue-500/10 text-blue-500" />
                <QuickLink href="/admin/profile" icon={User} label="Profile" color="bg-orange-500/10 text-orange-500" />
                <QuickLink href="/admin/profile" icon={Palette} label="Theme" color="bg-purple-500/10 text-purple-500" />
            </div>
         </div>
         <div className="rounded-xl border bg-card p-6 shadow-sm min-h-[300px]">
             <h3 className="font-bold text-lg mb-4 uppercase tracking-tight">Recent Activity</h3>
             <div className="space-y-4">
                 {stats.projects > 0 ? (
                    <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/30">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                           <Plus className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="font-bold text-sm">Project data synchronized</p>
                            <p className="text-xs text-muted-foreground">The platform is successfully connected to your Supabase instance.</p>
                        </div>
                    </div>
                 ) : (
                    <div className="text-center py-10">
                        <p className="text-sm text-muted-foreground italic">No recent activity detected. Connect your data to see updates here.</p>
                    </div>
                 )}
             </div>
         </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, description }: { label: string, value: string, description: string }) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm border-white/5 hover:border-primary/20 transition-colors">
      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
      <h3 className="text-3xl font-black text-foreground italic">{value}</h3>
      <p className="text-xs text-muted-foreground mt-2 font-medium">{description}</p>
    </div>
  )
}

function QuickLink({ href, icon: Icon, label, color }: { href: string, icon: any, label: string, color: string }) {
  return (
    <Link href={href}>
      <div className={cn("p-4 rounded-xl border border-transparent hover:border-white/10 transition-all flex flex-col items-center gap-2 group", color)}>
        <Icon className="h-6 w-6 group-hover:scale-110 transition-transform" />
        <span className="text-xs font-black uppercase tracking-tighter">{label}</span>
      </div>
    </Link>
  )
}

import { cn } from "@/lib/utils"
