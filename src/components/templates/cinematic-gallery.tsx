"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { X, PlayCircle } from "lucide-react"

interface MediaItem {
  type: "IMAGE" | "VIDEO"
  url: string
  caption: string
}

export function CinematicGallery({ items }: { items: MediaItem[] }) {
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null)

  return (
    <section className="bg-[#050505] text-white py-24">
      <div className="container px-6 mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
            <div className="space-y-4">
                <h3 className="text-primary font-bold tracking-[0.4em] uppercase text-sm">Visions in Frame</h3>
                <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase">Captured Moments</h2>
            </div>
            <p className="text-gray-500 max-w-xs text-sm font-medium">A visual archive of the milestones, community interactions, and the spirit of our constituency.</p>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 transition-all duration-500">
          {items.map((item, i) => (
            <div 
              key={i} 
              className="mb-6 relative overflow-hidden group cursor-pointer border border-white/5 shadow-2xl"
              onClick={() => setSelectedItem(item)}
            >
              <img 
                src={item.type === "IMAGE" ? item.url : `https://img.youtube.com/vi/${item.url.split('embed/')[1]}/maxresdefault.jpg`} 
                alt={item.caption} 
                className="w-full grayscale group-hover:grayscale-0 transition-all duration-700 scale-100 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-6 text-center">
                {item.type === "VIDEO" && <PlayCircle className="h-12 w-12 text-primary mb-4" />}
                <p className="text-sm font-bold uppercase tracking-widest">{item.caption}</p>
                <span className="text-[10px] text-primary font-black mt-2 tracking-widest uppercase">{item.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-300">
          <button 
            className="absolute top-8 right-8 text-white hover:text-primary transition-colors"
            onClick={() => setSelectedItem(null)}
          >
            <X className="h-10 w-10" />
          </button>
          
          <div className="max-w-5xl w-full h-full flex flex-col items-center justify-center gap-8">
            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-[0_0_50px_rgba(255,0,0,0.1)]">
                {selectedItem.type === "IMAGE" ? (
                    <img src={selectedItem.url} className="w-full h-full object-contain" alt={selectedItem.caption} />
                ) : (
                    <iframe 
                        src={`${selectedItem.url}?autoplay=1`} 
                        className="w-full h-full" 
                        allow="autoplay; encrypted-media" 
                        allowFullScreen
                    ></iframe>
                )}
            </div>
            <div className="text-center space-y-2 max-w-2xl">
                <h4 className="text-2xl font-black uppercase tracking-tighter">{selectedItem.caption}</h4>
                <p className="text-gray-500 text-sm font-bold tracking-widest uppercase">{selectedItem.type} ARCHIVE</p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
