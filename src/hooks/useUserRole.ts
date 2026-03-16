"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"

export type UserRole = "MLA" | "ADMIN" | "STAFF" | "SUPER_ADMIN" | null

export function useUserRole() {
  const supabase = createClient()
  const [role, setRole] = useState<UserRole>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getRole() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      // Check Super Admin first
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_super_admin")
        .eq("id", user.id)
        .single()

      if (profile?.is_super_admin) {
        setRole("SUPER_ADMIN")
        setLoading(false)
        return
      }

      // Check Staff role
      const { data: staff } = await supabase
        .from("mla_staff")
        .select("role")
        .eq("user_id", user.id)
        .single()

      if (staff) {
        setRole(staff.role as UserRole)
      }
      
      setLoading(false)
    }

    getRole()
  }, [])

  return { role, loading }
}
