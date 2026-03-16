"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Image as ImageIcon, Video, Upload, Trash2, Youtube } from "lucide-react"

export default function GalleryPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [items, setItems] = useState<any[]>([])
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
          const { data: galleryData } = await supabase
            .from("gallery_items")
            .select("*")
            .eq("mla_id", mlaData.id)
          
          if (galleryData) setItems(galleryData)
        }
      }
      setFetching(false)
    }
    fetchData()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    
    const { error } = await supabase
        .from("gallery_items")
        .delete()
        .eq("id", id)

    if (error) {
        alert("Error deleting item: " + error.message)
    } else {
        setItems(items.filter(item => item.id !== id))
    }
  }

  const handleAddLink = async () => {
    const url = prompt("Enter Youtube/Image URL:")
    if (!url) return
    const caption = prompt("Enter caption:")
    const type = url.includes("youtube") || url.includes("vimeo") ? "VIDEO" : "IMAGE"

    const { data, error } = await supabase
        .from("gallery_items")
        .insert({
            mla_id: mlaId,
            url,
            caption: caption || "Media Item",
            type
        })
        .select()
        .single()

    if (error) {
        alert("Error adding item: " + error.message)
    } else if (data) {
        setItems([...items, data])
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !mlaId) return

    setLoading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `gallery/${mlaId}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, file)

    if (uploadError) {
      alert("Upload failed: " + uploadError.message)
    } else {
      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath)
      
      const { data, error } = await supabase
        .from("gallery_items")
        .insert({
            mla_id: mlaId,
            url: publicUrl,
            caption: file.name.split('.')[0],
            type: "IMAGE"
        })
        .select()
        .single()

      if (error) {
        alert("Database error: " + error.message)
      } else if (data) {
        setItems([...items, data])
      }
    }
    setLoading(false)
  }

  if (fetching) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading gallery...</div>

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gallery & Media</h2>
          <p className="text-muted-foreground">Manage images and video embeds for your website.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleAddLink}>
                <Youtube className="h-4 w-4" />
                Add Link
            </Button>
            <Button className="gap-2" onClick={() => document.getElementById('gallery-upload')?.click()} disabled={loading}>
                <Upload className="h-4 w-4" />
                {loading ? "Uploading..." : "Upload Image"}
            </Button>
            <input 
              id="gallery-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
            <div className="col-span-full py-20 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                No items in gallery. Add your first photo or video link above.
            </div>
        ) : (
            items.map((item) => (
              <Card key={item.id} className="overflow-hidden group">
                <div className="aspect-video relative bg-muted flex items-center justify-center overflow-hidden">
                    {item.type === "IMAGE" ? (
                        <img src={item.url} alt={item.caption} className="object-cover w-full h-full transition-transform group-hover:scale-105" />
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <Video className="h-10 w-10 text-muted-foreground" />
                            <span className="text-xs font-mono">Video Embed</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button 
                            variant="destructive" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleDelete(item.id)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                <CardContent className="p-4">
                  <p className="font-medium truncate">{item.caption}</p>
                  <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{item.type}</p>
                </CardContent>
              </Card>
            ))
        )}
      </div>
    </div>
  )
}
