import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sparkles, Layout, Database, Download, ShieldCheck } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center font-black italic">MLA</div>
            <span className="font-black tracking-tighter text-xl">BUILDER</span>
          </div>
          <Link href="/login">
            <Button variant="ghost" className="hover:bg-white/10">Staff Login</Button>
          </Link>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative pt-48 pb-32 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl aspect-[2/1] bg-primary/20 blur-[120px] rounded-full opacity-50" />
          
          <div className="container px-6 mx-auto relative z-10 text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Sparkles className="h-3 w-3" />
              Next Generation CMS
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
              CINEMATIC SITES FOR <span className="text-primary italic">PEOPLE'S REPRESENTATIVES</span>
            </h1>
            
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-12 duration-1000">
              The premium website builder designed specifically for MLAs. Tell your constituency's story with high-impact visuals and effortless data management.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-16 duration-1000">
              <Link href="/login">
                <Button size="lg" className="h-14 px-10 text-lg font-bold rounded-full transition-transform hover:scale-105 active:scale-95">
                  Start Building Your Site
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold border-white/10 rounded-full hover:bg-white/10">
                  Explore Features
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32 bg-zinc-950/50">
          <div className="container px-6 mx-auto">
            <div className="grid md:grid-cols-3 gap-12">
              <FeatureCard 
                icon={Layout}
                title="Cinematic Templates"
                description="Scroll-driven storytelling with high-impact layout and dynamic animations optimized for service showcases."
              />
              <FeatureCard 
                icon={Database}
                title="One-Click Sync"
                description="Effortless content management for bio, projects, and media. Changes reflect instantly on your public site."
              />
              <FeatureCard 
                icon={Download}
                title="Standalone Export"
                description="Download your entire website as a high-performance ZIP bundle for custom hosting or offline backup."
              />
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-32 border-t border-white/5">
          <div className="container px-6 mx-auto text-center">
            <div className="max-w-4xl mx-auto p-12 rounded-[40px] bg-gradient-to-b from-primary/20 to-transparent border border-white/5">
              <ShieldCheck className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6">READY TO SHOWCASE YOUR VISION?</h2>
              <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
                Join the representatives who are already using cinematic sites to engage with their citizens more effectively.
              </p>
              <Link href="/login">
                <Button size="lg" className="h-16 px-12 text-xl font-black rounded-full shadow-[0_0_50px_-12px_rgba(255,0,0,0.5)]">
                  GET STARTED NOW
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-white/5 text-center text-zinc-600 text-sm tracking-widest font-bold uppercase">
        &copy; {new Date().getFullYear()} MLA SITE BUILDER | PRODUCED BY ANTIGRAVITY
      </footer>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="space-y-4 group">
      <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-black transition-all duration-300">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      <p className="text-zinc-500 leading-relaxed">
        {description}
      </p>
    </div>
  )
}
