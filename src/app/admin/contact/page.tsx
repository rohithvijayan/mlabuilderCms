"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Facebook, Twitter, Instagram, Linkedin, MapPin, Phone, Mail, Globe } from "lucide-react"

export default function ContactPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [mlaId, setMlaId] = useState<string | null>(null)
  const [contact, setContact] = useState({
    address: "",
    phone: "",
    email: "",
    map_embed_url: "",
    social_links: {
      facebook: "",
      twitter: "",
      instagram: "",
      linkedin: ""
    }
  })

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
          const { data: contactData } = await supabase
            .from("contact_info")
            .select("*")
            .eq("mla_id", mlaData.id)
            .single()

          if (contactData) {
            setContact({
                ...contactData,
                social_links: contactData.social_links || contact.social_links
            })
          }
        }
      }
      setFetching(false)
    }
    fetchData()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    const { error } = await supabase
        .from("contact_info")
        .upsert({
            ...contact,
            mla_id: mlaId,
            updated_at: new Date().toISOString()
        })

    if (error) {
        alert("Error saving contact info: " + error.message)
    } else {
        alert("Contact info updated successfully!")
    }
    setLoading(false)
  }

  if (fetching) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading contact info...</div>

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <Card>
        <CardHeader>
          <CardTitle>Office & Contact Details</CardTitle>
          <CardDescription>
            Where can people reach you? This information will be in the footer and contact sections.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" /> Address
            </label>
            <Textarea 
                value={contact.address}
                onChange={e => setContact({...contact, address: e.target.value})}
                placeholder="Constituency Office, 123 Main St..." 
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" /> Phone Number
              </label>
              <Input 
                value={contact.phone}
                onChange={e => setContact({...contact, phone: e.target.value})}
                placeholder="+91-XXXXX-XXXXX" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" /> Email Address
              </label>
              <Input 
                value={contact.email}
                onChange={e => setContact({...contact, email: e.target.value})}
                placeholder="mla@constituency.gov" 
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2 font-mono text-xs">
                MAP_EMBED_URL
            </label>
            <Input 
                value={contact.map_embed_url}
                onChange={e => setContact({...contact, map_embed_url: e.target.value})}
                placeholder="Google Maps iframe src URL..." 
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
          <CardDescription>
            Connect with your citizens on social platforms.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { id: "facebook", name: "Facebook", icon: Facebook, placeholder: "https://facebook.com/..." },
            { id: "twitter", name: "Twitter", icon: Twitter, placeholder: "https://twitter.com/..." },
            { id: "instagram", name: "Instagram", icon: Instagram, placeholder: "https://instagram.com/..." },
            { id: "linkedin", name: "LinkedIn", icon: Linkedin, placeholder: "https://linkedin.com/in/..." },
          ].map((social) => (
            <div key={social.id} className="flex gap-4 items-center">
              <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-lg border bg-muted/50">
                <social.icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase">{social.name}</label>
                <Input 
                    value={contact.social_links[social.id as keyof typeof contact.social_links] || ""}
                    onChange={e => setContact({
                        ...contact,
                        social_links: { ...contact.social_links, [social.id]: e.target.value }
                    })}
                    placeholder={social.placeholder} 
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => window.location.reload()}>Discard Changes</Button>
        <Button 
            disabled={loading}
            onClick={handleSave}
        >
            {loading ? "Updating..." : "Update Contact Info"}
        </Button>
      </div>
    </div>
  )
}
