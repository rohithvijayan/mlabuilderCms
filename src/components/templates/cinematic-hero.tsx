"use client"

import { cn } from "@/lib/utils"

interface HeroProps {
  name: string
  constituency: string
  tagline: string
  photoUrl: string
  stats: { label: string; value: string }[]
}

export function CinematicHero({ name, constituency, tagline, photoUrl, stats }: HeroProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black text-white">
      {/* Background with cinematic overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={photoUrl || "https://images.unsplash.com/photo-1524178232363-1fb2b075b655"} 
          alt={name} 
          className="w-full h-full object-cover opacity-60 scale-105 transition-transform duration-[20s] ease-linear animate-in fade-in zoom-in"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      <div className="container relative z-10 px-6 py-24 mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h2 className="text-primary text-xl font-bold tracking-[0.2em] uppercase animate-in slide-in-from-bottom duration-700">
            {constituency}
          </h2>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter animate-in slide-in-from-bottom duration-1000 delay-200">
            {name}
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-2xl text-gray-300 font-medium italic animate-in slide-in-from-bottom duration-1000 delay-400">
            "{tagline}"
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-12 animate-in fade-in duration-1000 delay-700">
          {stats.map((stat, i) => (
            <div key={i} className="space-y-1">
              <span className="block text-4xl md:text-5xl font-black text-primary">{stat.value}</span>
              <span className="block text-xs uppercase tracking-widest text-gray-400 font-bold">{stat.label}</span>
            </div>
          ))}
        </div>

        <div className="pt-12">
            <button className="px-8 py-4 bg-white text-black font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl">
                Explore the Vision
            </button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-px h-12 bg-gradient-to-b from-white to-transparent" />
      </div>
    </section>
  )
}
