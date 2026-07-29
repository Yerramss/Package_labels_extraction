import { createFileRoute } from "@tanstack/react-router"

// import { MediaUpload } from "@/components/MediaUpload"
import { RgbGbrProcessor } from "@/components/RgbGbrProcessor"

export const Route = createFileRoute("/_layout/media-upload")({
  component: MediaUploadPage,
})

function MediaUploadPage() {
  return (
      <div style={{ marginTop: "40px" }}>
        <RgbGbrProcessor />
      </div>
    
  )
}