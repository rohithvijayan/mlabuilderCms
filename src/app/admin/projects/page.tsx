"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, ExternalLink, FolderKanban } from "lucide-react"

export default function ProjectsPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [projects, setProjects] = useState<any[]>([])
  const [mlaId, setMlaId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: mlaData } = await supabase
          .from("mla")
          .select("id")
          .eq("user_id", user.id)
          .single()

        if (mlaData) {
          setMlaId(mlaData.id)
          const { data: projectData } = await supabase
            .from("projects")
            .select("*")
            .eq("mla_id", mlaData.id)
            .order("date", { ascending: false })
          
          if (projectData) setProjects(projectData)
        }
      }
      setFetching(false)
    }
    fetchData()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return
    
    const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", id)

    if (error) {
        alert("Error deleting project: " + error.message)
    } else {
        setProjects(projects.filter(p => p.id !== id))
    }
  }

  const handleAdd = async () => {
    const title = prompt("Enter project title:")
    if (!title) return
    
    const budget = prompt("Enter budget (e.g. ₹50 Cr):")
    
    const { data, error } = await supabase
        .from("projects")
        .insert({
            mla_id: mlaId,
            title,
            budget,
            date: new Date().toISOString().split('T')[0],
            status: "Running"
        })
        .select()
        .single()

    if (error) {
        alert("Error adding project: " + error.message)
    } else if (data) {
        setProjects([data, ...projects])
    }
  }

  if (fetching) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading projects...</div>

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Projects & Achievements</h2>
          <p className="text-muted-foreground">Manage the works and progress shown on your site.</p>
        </div>
        <Button className="gap-2" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Projects ({projects.length})</CardTitle>
          <CardDescription>
            List of all projects currently displayed in the cinematic timeline and work sections.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                        No projects found. Use the "Add Project" button to create your first achievement.
                    </TableCell>
                </TableRow>
              ) : (
                projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.title}</TableCell>
                      <TableCell>{project.budget}</TableCell>
                      <TableCell>{project.date}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                          {project.status || "Planned"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive hover:text-destructive hover:bg-destructive/10" 
                            title="Delete"
                            onClick={() => handleDelete(project.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
