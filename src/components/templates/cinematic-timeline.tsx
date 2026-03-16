"use client"

import { cn } from "@/lib/utils"

interface TimelineEvent {
  year: string
  title: string
  description: string
}

export function CinematicTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <section className="bg-black text-white py-32 relative overflow-hidden">
      {/* Background Decorative Text */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[40rem] font-black text-white/[0.02] select-none pointer-events-none -rotate-90">
        JOURNEY
      </div>

      <div className="container px-6 mx-auto relative z-10">
        <div className="max-w-3xl mx-auto space-y-16">
          <div className="text-center space-y-4 mb-24">
            <h3 className="text-primary font-bold tracking-[0.4em] uppercase text-sm">Our Legacy</h3>
            <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-none">The Path of Progress</h2>
          </div>

          <div className="relative border-l border-white/20 ml-4 md:ml-0 md:left-1/2 md:-translate-x-px">
            {events.map((event, i) => (
              <div 
                key={i} 
                className={cn(
                    "mb-24 relative md:w-1/2",
                    i % 2 === 0 ? "md:ml-auto md:pl-16" : "md:mr-auto md:pr-16 md:text-right"
                )}
              >
                {/* Timeline Dot */}
                <div className="absolute top-0 -left-[1.85rem] md:left-auto md:right-auto w-4 h-4 rounded-full bg-primary shadow-[0_0_15px_rgba(255,0,0,0.8)] border-4 border-black transition-transform group-hover:scale-150" 
                    style={{ 
                        left: i % 2 === 0 ? "-2.12rem" : "auto", 
                        right: i % 2 === 1 ? "-2.12rem" : "auto" 
                    }} 
                />

                <div className="space-y-4">
                  <span className="block text-4xl md:text-6xl font-black text-white/10 tracking-tighter leading-none mb-2 font-mono">
                    {event.year}
                  </span>
                  <h4 className="text-2xl font-bold uppercase tracking-tight text-white">{event.title}</h4>
                  <p className="text-gray-400 font-medium leading-relaxed max-w-md ml-auto mr-auto md:ml-0 md:mr-0">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
