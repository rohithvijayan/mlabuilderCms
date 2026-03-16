"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  User,
  FolderKanban,
  Image as ImageIcon,
  Mail,
  Settings,
  Globe,
  LogOut
} from "lucide-react"

import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { useUserRole } from "@/hooks/useUserRole"
import { ShieldAlert } from "lucide-react"

const sidebarItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard, roles: ["MLA", "ADMIN", "STAFF"] },
  { name: "Profile", href: "/admin/profile", icon: User, roles: ["MLA", "ADMIN"] },
  { name: "Projects", href: "/admin/projects", icon: FolderKanban, roles: ["MLA", "ADMIN", "STAFF"] },
  { name: "Gallery", href: "/admin/gallery", icon: ImageIcon, roles: ["MLA", "ADMIN", "STAFF"] },
  { name: "Contact Info", href: "/admin/contact", icon: Mail, roles: ["MLA", "ADMIN"] },
  { name: "Settings", href: "/admin/settings", icon: Settings, roles: ["MLA", "ADMIN"] },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const supabase = createClient()
  const router = useRouter()
  const { role, loading } = useUserRole()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  const filteredItems = sidebarItems.filter(item => 
    role === "SUPER_ADMIN" || item.roles.includes(role as string)
  )

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 border-r bg-card hidden md:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b px-6">
            <span className="text-xl font-bold tracking-tight">MLA CMS</span>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            {loading ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-9 w-full bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              filteredItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                )
              })
            )}
          </nav>
          <div className="border-t p-4">
            {!loading && role === "SUPER_ADMIN" && (
                <Link
                  href="/admin/super-admin"
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold text-primary hover:bg-primary/10 mb-1",
                    pathname.startsWith("/admin/super-admin") && "bg-primary/20"
                  )}
                >
                  <ShieldAlert className="h-4 w-4" />
                  System Admin
                </Link>
            )}
            <Link
              href="/"
              target="_blank"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Globe className="h-4 w-4" />
              View Site
            </Link>
            <button
              className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pl-64">
        <div className="h-16 border-b flex items-center justify-between px-8 bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <h1 className="text-lg font-semibold capitalize text-foreground">
            {pathname.startsWith("/admin/super-admin") ? "System Administration" : sidebarItems.find(i => i.href === pathname)?.name || "Dashboard"}
          </h1>
          <div className="flex items-center gap-4">
             <div className="flex flex-col items-end mr-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-primary shrink-0">
                  {loading ? "CHECKING..." : (role || "STAFF")}
                </span>
             </div>
             <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-black text-primary">
                {loading ? "?" : (role === "SUPER_ADMIN" ? "SA" : "S")}
             </div>
          </div>
        </div>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
