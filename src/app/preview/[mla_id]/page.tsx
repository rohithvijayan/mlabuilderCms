"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { CinematicHero } from "@/components/templates/cinematic-hero"
import { CinematicProjects } from "@/components/templates/cinematic-projects"
import { CinematicTimeline } from "@/components/templates/cinematic-timeline"
import { CinematicGallery } from "@/components/templates/cinematic-gallery"

export default function PreviewPage({ params }: { params: { mla_id: string } }) {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState<any>(null)

    useEffect(() => {
        async function fetchAllData() {
            setLoading(true)
            
            // 1. Fetch MLA Profile & Stats
            const { data: mla } = await supabase
                .from("mla")
                .select("*")
                .eq("id", params.mla_id)
                .single()

            if (!mla) {
                setLoading(false)
                return
            }

            // 2. Fetch Projects
            const { data: projects } = await supabase
                .from("projects")
                .select("*")
                .eq("mla_id", params.mla_id)
                .order("date", { ascending: false })

            // 3. Fetch Gallery
            const { data: gallery } = await supabase
                .from("gallery_items")
                .select("*")
                .eq("mla_id", params.mla_id)

            // 4. Fetch Contact
            const { data: contact } = await supabase
                .from("contact_info")
                .select("*")
                .eq("mla_id", params.mla_id)
                .single()

            setData({
                profile: mla,
                projects: projects || [],
                gallery: gallery || [],
                contact: contact || null
            })
            setLoading(false)
        }
        fetchAllData()
    }, [params.mla_id])

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center text-white font-black tracking-widest animate-pulse">
            LOADING CINEMATIC EXPERIENCE...
        </div>
    )

    if (!data) return (
        <div className="min-h-screen bg-black flex items-center justify-center text-white font-black tracking-widest">
            PROFILE NOT FOUND
        </div>
    )

    const { profile, projects, gallery } = data

    return (
        <main className="min-h-screen bg-black">
            <CinematicHero 
                name={profile.name}
                constituency={profile.constituency}
                tagline={profile.tagline}
                photoUrl={profile.photo_url}
                stats={profile.stats || [
                    { label: "Projects", value: projects.length.toString() },
                    { label: "Vision", value: "2030" }
                ]}
            />
            
            {/* Using projects as timeline for now if no specific timeline table */}
            <CinematicTimeline 
                events={projects.map((p: any) => ({
                    year: p.date?.split("-")[0] || "2024",
                    title: p.title,
                    description: p.description || ""
                }))} 
            />
            
            <CinematicProjects 
                projects={projects.map((p: any) => ({
                    title: p.title,
                    description: p.description || "",
                    imageUrl: p.image_url,
                    budget: p.budget,
                    date: p.date
                }))} 
            />

            <CinematicGallery 
                items={gallery.map((g: any) => ({
                    type: g.type,
                    url: g.url,
                    caption: g.caption
                }))} 
            />
            
            <section className="bg-black text-white py-32 border-t border-white/5">
                <div className="container px-6 mx-auto text-center space-y-12">
                    <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase">JOIN THE JOURNEY</h2>
                    <p className="text-gray-400 max-w-xl mx-auto italic">
                        "{profile.tagline}"
                    </p>
                    {data.contact && (
                         <div className="flex justify-center gap-6">
                            {data.contact.social_links?.facebook && <div className="h-12 w-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">FB</div>}
                            {data.contact.social_links?.twitter && <div className="h-12 w-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">TW</div>}
                            {data.contact.social_links?.instagram && <div className="h-12 w-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">IG</div>}
                         </div>
                    )}
                </div>
            </section>

            <footer className="bg-[#050505] text-gray-500 py-12 border-t border-white/5 text-center text-xs tracking-widest font-bold uppercase">
                &copy; {new Date().getFullYear()} {profile.name} | Produced for the People
            </footer>
        </main>
    )
}
