// import { useState } from "react"

// type UploadedMedia = {
//   message: string
//   media_type: "image" | "video"
//   filename: string
//   original_filename: string
//   content_type: string
//   url: string
// }

// const API_BASE_URL = "http://localhost:8000"

// export function MediaUpload() {
//   const [selectedFile, setSelectedFile] = useState<File | null>(null)
//   const [uploadedMedia, setUploadedMedia] = useState<UploadedMedia | null>(null)
//   const [isUploading, setIsUploading] = useState(false)
//   const [error, setError] = useState("")

//   async function handleUpload() {
//     if (!selectedFile) {
//       setError("Please select an image or video first.")
//       return
//     }

//     setIsUploading(true)
//     setError("")
//     setUploadedMedia(null)

//     const formData = new FormData()
//     formData.append("file", selectedFile)

//     try {
//       const response = await fetch(`${API_BASE_URL}/api/v1/img_video/upload`, {
//         method: "POST",
//         body: formData,
//       })

//       if (!response.ok) {
//         const errorData = await response.json()
//         throw new Error(errorData.detail || "Upload failed.")
//       }

//       const data: UploadedMedia = await response.json()
//       setUploadedMedia(data)
//     } catch (err) {
//       if (err instanceof Error) {
//         setError(err.message)
//       } else {
//         setError("Something went wrong while uploading.")
//       }
//     } finally {
//       setIsUploading(false)
//     }
//   }

//   const fullMediaUrl = uploadedMedia
//     ? `${API_BASE_URL}${uploadedMedia.url}`
//     : ""

//   return (
//     <div style={{ maxWidth: "700px" }}>
//       <h2>Upload Image or Video</h2>

//       <div style={{ marginTop: "20px" }}>
//         <input
//           type="file"
//           accept="image/*,video/*"
//           onChange={(event) => {
//             const file = event.target.files?.[0] || null
//             setSelectedFile(file)
//             setUploadedMedia(null)
//             setError("")
//           }}
//         />
//       </div>

//       {selectedFile && (
//         <p style={{ marginTop: "12px" }}>
//           Selected file: <strong>{selectedFile.name}</strong>
//         </p>
//       )}

//       <button
//         type="button"
//         onClick={handleUpload}
//         disabled={isUploading}
//         style={{
//           marginTop: "16px",
//           padding: "10px 18px",
//           borderRadius: "8px",
//           border: "none",
//           cursor: isUploading ? "not-allowed" : "pointer",
//         }}
//       >
//         {isUploading ? "Uploading..." : "Upload"}
//       </button>

//       {error && (
//         <p style={{ color: "red", marginTop: "16px" }}>
//           {error}
//         </p>
//       )}

//       {uploadedMedia && (
//         <div style={{ marginTop: "24px" }}>
//           <p>
//             Uploaded successfully:{" "}
//             <strong>{uploadedMedia.original_filename}</strong>
//           </p>

//           {uploadedMedia.media_type === "image" && (
//             <img
//               src={fullMediaUrl}
//               alt={uploadedMedia.original_filename}
//               style={{
//                 width: "100%",
//                 maxWidth: "500px",
//                 borderRadius: "10px",
//                 border: "1px solid #444",
//                 marginTop: "12px",
//               }}
//             />
//           )}

//           {uploadedMedia.media_type === "video" && (
//             <video
//               controls
//               style={{
//                 width: "100%",
//                 maxWidth: "500px",
//                 borderRadius: "10px",
//                 border: "1px solid #444",
//                 marginTop: "12px",
//               }}
//             >
//               <source src={fullMediaUrl} type={uploadedMedia.content_type} />
//               Your browser does not support the video tag.
//             </video>
//           )}

//           <p style={{ marginTop: "12px", wordBreak: "break-all" }}>
//             File URL: {fullMediaUrl}
//           </p>
//         </div>
//       )}
//     </div>
//   )
// }