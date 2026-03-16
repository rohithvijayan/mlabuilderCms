"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload } from "lucide-react"

export default function ProfilePage() {
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [profile, setProfile] = useState({
    id: "",
    name: "",
    constituency: "",
    tagline: "",
    bio: "",
    photo_url: "",
    theme_config: {
        accent_color: "#ff0000",
        base_theme: "dark"
    }
  })

  useEffect(() => {
    async function fetchProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data, error } = await supabase
          .from("mla")
          .select("*")
          .eq("user_id", user.id)
          .single()

        if (data) {
          setProfile({
              ...data,
              theme_config: data.theme_config || { accent_color: "#ff0000", base_theme: "dark" }
          })
        }
      }
      setFetching(false)
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
        const { error } = await supabase
            .from("mla")
            .upsert({
                ...profile,
                user_id: user.id,
                updated_at: new Date().toISOString()
            })

        if (error) {
            alert("Error saving profile: " + error.message)
        } else {
            alert("Profile saved successfully!")
        }
    }
    setLoading(false)
  }

  if (fetching) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading profile...</div>

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <Card>
        <CardHeader>
          <CardTitle>MLA Profile</CardTitle>
          <CardDescription>
            Manage the primary information displayed on the cinematic website.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input 
                value={profile.name} 
                onChange={e => setProfile({...profile, name: e.target.value})}
                placeholder="Hon. Shri Name" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Constituency</label>
              <Input 
                value={profile.constituency}
                onChange={e => setProfile({...profile, constituency: e.target.value})}
                placeholder="Name of Constituency" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Tagline / Motto</label>
            <Input 
                value={profile.tagline}
                onChange={e => setProfile({...profile, tagline: e.target.value})}
                placeholder="Service Above Self" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Biography</label>
            <Textarea 
              value={profile.bio}
              onChange={e => setProfile({...profile, bio: e.target.value})}
              placeholder="Tell the story of your service and vision..." 
              className="min-h-[150px]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Profile Photo</label>
            <div className="flex gap-4 items-start">
                <div 
                  className="h-24 w-24 rounded-full bg-muted flex flex-col items-center justify-center text-[10px] text-muted-foreground border shrink-0 overflow-hidden cursor-pointer hover:bg-muted/80 transition-colors relative group"
                  onClick={() => document.getElementById('photo-upload')?.click()}
                >
                    {profile.photo_url ? (
                        <>
                          <img src={profile.photo_url} alt="Profile" className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white font-bold">CHANGE</span>
                          </div>
                        </>
                    ) : (
                      <>
                        <Upload className="h-6 w-6 mb-1" />
                        <span>UPLOAD</span>
                      </>
                    )}
                </div>
                <div className="flex-1 space-y-2">
                  <Input 
                      value={profile.photo_url}
                      onChange={e => setProfile({...profile, photo_url: e.target.value})}
                      placeholder="Paste image URL or click to upload..." 
                      className="flex-1" 
                  />
                  <p className="text-[10px] text-muted-foreground italic">
                    Supported: JPG, PNG, WEBP. Max 2MB recommended.
                  </p>
                  <input 
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setLoading(true)
                        const fileExt = file.name.split('.').pop()
                        const fileName = `${Math.random()}.${fileExt}`
                        const filePath = `profiles/${fileName}`

                        const { error: uploadError } = await supabase.storage
                          .from('media')
                          .upload(filePath, file)

                        if (uploadError) {
                          alert("Upload failed: " + uploadError.message)
                        } else {
                          const { data: { publicUrl } } = supabase.storage
                            .from('media')
                            .getPublicUrl(filePath)
                          
                          setProfile({...profile, photo_url: publicUrl})
                        }
                        setLoading(false)
                      }
                    }}
                  />
                </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branding & Theme</CardTitle>
          <CardDescription>
            Customize the look and feel of the cinematic templates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Accent Color</label>
              <div className="flex gap-2">
                <input 
                    type="color" 
                    className="h-9 w-12 rounded border p-1 bg-background" 
                    value={profile.theme_config.accent_color}
                    onChange={e => setProfile({
                        ...profile, 
                        theme_config: {...profile.theme_config, accent_color: e.target.value}
                    })}
                />
                <Input 
                    value={profile.theme_config.accent_color}
                    onChange={e => setProfile({
                        ...profile, 
                        theme_config: {...profile.theme_config, accent_color: e.target.value}
                    })}
                    className="flex-1" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Base Theme</label>
              <select 
                title="Theme"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                value={profile.theme_config.base_theme}
                onChange={e => setProfile({
                    ...profile, 
                    theme_config: {...profile.theme_config, base_theme: e.target.value}
                })}
              >
                <option value="dark">Cinematic Dark</option>
                <option value="light">CPIM Light</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => router.refresh()}>Cancel</Button>
        <Button 
            disabled={loading}
            onClick={handleSave}
        >
            {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  )
}
