"use client"

import { cn } from "@/lib/utils"

interface Project {
  title: string
  description: string
  imageUrl: string
  budget?: string
  date?: string
}

export function CinematicProjects({ projects }: { projects: Project[] }) {
  return (
    <section className="bg-[#050505] text-white py-24 overflow-hidden">
      <div className="container px-6 mx-auto">
        <div className="mb-20 text-center space-y-4">
            <h3 className="text-sm font-bold tracking-[0.3em] uppercase text-primary">Achievements</h3>
            <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter">TRANSFORMING REALITY</h2>
        </div>

        <div className="space-y-32">
          {projects.map((project, i) => (
            <div 
                key={i} 
                className={cn(
                    "group relative flex flex-col md:flex-row items-center gap-12",
                    i % 2 === 1 ? "md:flex-row-reverse" : ""
                )}
            >
              {/* Image side */}
              <div className="w-full md:w-3/5 overflow-hidden border border-white/10 shadow-2xl relative aspect-[16/9]">
                <img 
                    src={project.imageUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    alt={project.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-6 left-6 font-mono text-xs text-gray-400">
                    {project.date || "2024 RELEASE"}
                </div>
              </div>

              {/* Text side */}
              <div className="w-full md:w-2/5 space-y-6">
                <div className="space-y-2">
                    <span className="text-primary font-bold text-sm tracking-widest">{project.budget || "PROJECT CASE STUDY"}</span>
                    <h4 className="text-3xl md:text-5xl font-black leading-tight uppercase tracking-tighter">{project.title}</h4>
                </div>
                <p className="text-gray-400 text-lg leading-relaxed font-medium">
                    {project.description}
                </p>
                <div className="pt-4">
                    <button className="text-sm font-bold tracking-[0.2em] uppercase border-b-2 border-primary pb-1 hover:text-primary transition-colors">
                        View Details
                    </button>
                </div>
              </div>

              {/* Background index number */}
              <div className={cn(
                  "absolute -z-10 text-[20rem] font-black text-white/[0.03] select-none pointer-events-none hidden lg:block",
                  i % 2 === 0 ? "-right-20 top-0" : "-left-20 top-0"
              )}>
                0{i + 1}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
