import { useEffect, useRef, useState } from "react"

const RGB_GBR_SERVICE_URL = "http://localhost:8001"

// Main FastAPI backend endpoint
const BACKEND_API_URL = `${import.meta.env.VITE_API_URL}/api/v1`

export function RgbGbrProcessor() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [rawPreviewUrl, setRawPreviewUrl] = useState("")
  const [processedImageUrl, setProcessedImageUrl] = useState("")
  const [ocrText, setOcrText] = useState("")
  const [ocrJson, setOcrJson] = useState<any>(null)
  const [modelPrompt, setModelPrompt] = useState("")
  const [selectedOcrIndex, setSelectedOcrIndex] = useState<number | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")

  const imageRef = useRef<HTMLImageElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    console.log("Selected file:", file)

    setSelectedFile(file)
    setProcessedImageUrl("")
    setOcrText("")
    setOcrJson(null)
    setSelectedOcrIndex(null)
    setError("")

    const previewUrl = URL.createObjectURL(file)
    setRawPreviewUrl(previewUrl)
  }

  // function drawOcrBoxes() {
  //   const image = imageRef.current
  //   const canvas = canvasRef.current

  //   if (!image || !canvas) {
  //     return
  //   }

  //   const ctx = canvas.getContext("2d")

  //   if (!ctx) {
  //     return
  //   }

  //   const displayWidth = image.clientWidth
  //   const displayHeight = image.clientHeight

  //   canvas.width = displayWidth
  //   canvas.height = displayHeight

  //   ctx.clearRect(0, 0, canvas.width, canvas.height)

  //   const results = ocrJson?.json_result

  //   if (!Array.isArray(results)) {
  //     return
  //   }

  //   // GLM-OCR coordinates are usually normalized to 0-1000.
  //   // So we convert them to the displayed image size.
  //   const scaleX = displayWidth / 1000
  //   const scaleY = displayHeight / 1000

  //   results.forEach((item: any, index: number) => {
  //     const polygon = item.polygon
  //     const bbox = item.bbox_2d

  //     ctx.lineWidth = 2
  //     ctx.strokeStyle = "lime"
  //     ctx.fillStyle = "rgba(0, 255, 0, 0.12)"

  //     // Prefer polygon because it follows curved/tilted text regions better.
  //     if (Array.isArray(polygon) && polygon.length > 0) {
  //       ctx.beginPath()

  //       polygon.forEach((point: number[], pointIndex: number) => {
  //         const x = point[0] * scaleX
  //         const y = point[1] * scaleY

  //         if (pointIndex === 0) {
  //           ctx.moveTo(x, y)
  //         } else {
  //           ctx.lineTo(x, y)
  //         }
  //       })

  //       ctx.closePath()
  //       ctx.fill()
  //       ctx.stroke()
  //     } else if (Array.isArray(bbox) && bbox.length === 4) {
  //       // Fallback to normal rectangle bbox.
  //       const [x1, y1, x2, y2] = bbox

  //       ctx.strokeRect(
  //         x1 * scaleX,
  //         y1 * scaleY,
  //         (x2 - x1) * scaleX,
  //         (y2 - y1) * scaleY
  //       )
  //     }

  //     // Draw index number near the region.
  //     if (Array.isArray(bbox) && bbox.length === 4) {
  //       const [x1, y1] = bbox

  //       ctx.fillStyle = "lime"
  //       ctx.font = "14px Arial"
  //       ctx.fillText(String(index), x1 * scaleX + 4, y1 * scaleY + 16)
  //     }
  //   })
  // }
  function drawOcrBoxes() {
  const image = imageRef.current
  const canvas = canvasRef.current

  if (!image || !canvas) {
    return
  }

  const ctx = canvas.getContext("2d")

  if (!ctx) {
    return
  }

  const displayWidth = image.clientWidth
  const displayHeight = image.clientHeight

  canvas.width = displayWidth
  canvas.height = displayHeight

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const results = ocrJson?.json_result

  if (!Array.isArray(results)) {
    return
  }

  const scaleX = displayWidth / 1000
  const scaleY = displayHeight / 1000

  results.forEach((item: any, index: number) => {
    const polygon = item.polygon
    const bbox = item.bbox_2d

    const isSelected = selectedOcrIndex === index

    if (isSelected) {
      // Selected region
      ctx.lineWidth = 4
      ctx.strokeStyle = "orange"
      ctx.fillStyle = "rgba(255, 165, 0, 0.30)"
    } else {
      // Normal region
      ctx.lineWidth = 2
      ctx.strokeStyle = "lime"
      ctx.fillStyle = "rgba(0, 255, 0, 0.12)"
    }

    if (Array.isArray(polygon) && polygon.length > 0) {
      ctx.beginPath()

      polygon.forEach((point: number[], pointIndex: number) => {
        const x = point[0] * scaleX
        const y = point[1] * scaleY

        if (pointIndex === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })

      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    } else if (Array.isArray(bbox) && bbox.length === 4) {
      const [x1, y1, x2, y2] = bbox

      const x = x1 * scaleX
      const y = y1 * scaleY
      const width = (x2 - x1) * scaleX
      const height = (y2 - y1) * scaleY

      ctx.fillRect(x, y, width, height)
      ctx.strokeRect(x, y, width, height)
    }

    if (Array.isArray(bbox) && bbox.length === 4) {
      const [x1, y1] = bbox

      ctx.fillStyle = isSelected ? "orange" : "lime"
      ctx.font = "14px Arial"

      ctx.fillText(
        String(index),
        x1 * scaleX + 4,
        y1 * scaleY + 16
      )
    }
  })
}

  useEffect(() => {
  drawOcrBoxes()
}, [ocrJson, rawPreviewUrl, selectedOcrIndex])

function isPointInsidePolygon(
  x: number,
  y: number,
  polygon: number[][],
  scaleX: number,
  scaleY: number
): boolean {
  let inside = false

  for (
    let i = 0, j = polygon.length - 1;
    i < polygon.length;
    j = i++
  ) {
    const xi = polygon[i][0] * scaleX
    const yi = polygon[i][1] * scaleY

    const xj = polygon[j][0] * scaleX
    const yj = polygon[j][1] * scaleY

    const intersects =
      yi > y !== yj > y &&
      x <
        ((xj - xi) * (y - yi)) /
          (yj - yi) +
          xi

    if (intersects) {
      inside = !inside
    }
  }

  return inside
}

function handleCanvasClick(
  event: React.MouseEvent<HTMLCanvasElement>
) {
  const canvas = canvasRef.current

  if (!canvas) {
    return
  }

  const results = ocrJson?.json_result

  if (!Array.isArray(results)) {
    return
  }

  const rect = canvas.getBoundingClientRect()

  const clickX =
    (event.clientX - rect.left) *
    (canvas.width / rect.width)

  const clickY =
    (event.clientY - rect.top) *
    (canvas.height / rect.height)

  const scaleX = canvas.width / 1000
  const scaleY = canvas.height / 1000

  let clickedIndex: number | null = null

  for (let index = results.length - 1; index >= 0; index--) {
    const item = results[index]
    const polygon = item.polygon
    const bbox = item.bbox_2d

    if (
      Array.isArray(polygon) &&
      polygon.length >= 3 &&
      isPointInsidePolygon(
        clickX,
        clickY,
        polygon,
        scaleX,
        scaleY
      )
    ) {
      clickedIndex = index
      break
    }

    if (
      Array.isArray(bbox) &&
      bbox.length === 4
    ) {
      const [x1, y1, x2, y2] = bbox

      const left = x1 * scaleX
      const top = y1 * scaleY
      const right = x2 * scaleX
      const bottom = y2 * scaleY

      const insideBox =
        clickX >= left &&
        clickX <= right &&
        clickY >= top &&
        clickY <= bottom

      if (insideBox) {
        clickedIndex = index
        break
      }
    }
  }

  console.log("Clicked point:", {
    x: clickX,
    y: clickY,
  })

  console.log("Selected OCR index:", clickedIndex)

  setSelectedOcrIndex(clickedIndex)
}


  async function handleRgbToGbr() {
    console.log("RGB TO GBR BUTTON CLICKED")

    if (!selectedFile) {
      setError("Please select an image first.")
      return
    }

    setIsProcessing(true)
    setError("")
    setProcessedImageUrl("")
    setOcrText("")
    setOcrJson(null)

    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const response = await fetch(`${RGB_GBR_SERVICE_URL}/process`, {
        method: "POST",
        body: formData,
      })

      console.log("RGB response status:", response.status)

      if (!response.ok) {
        let errorMessage = "RGB to GBR image processing failed."

        try {
          const errorData = await response.json()
          errorMessage = errorData.detail || errorMessage
        } catch {
          // Keep default error message
        }

        throw new Error(errorMessage)
      }

      const imageBlob = await response.blob()
      const imageUrl = URL.createObjectURL(imageBlob)

      setProcessedImageUrl(imageUrl)
    } catch (err) {
      console.error("RGB frontend error:", err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Something went wrong while processing the image.")
      }
    } finally {
      setIsProcessing(false)
    }
  }

  async function handleOcrExtraction() {
    console.log("OCR BUTTON CLICKED")
    console.log("selectedFile:", selectedFile)

    if (!selectedFile) {
      setError("Please select an image first.")
      return
    }

    setIsProcessing(true)
    setError("")
    setProcessedImageUrl("")
    setOcrText("")
    setOcrJson(null)

    const formData = new FormData()
    formData.append("file", selectedFile)
    formData.append("prompt", modelPrompt)

    try {
      const url = `${BACKEND_API_URL}/glm_OCR/image-extract`
      console.log("Calling GLM OCR URL:", url)

      const response = await fetch(url, {
        method: "POST",
        body: formData,
      })

      console.log("OCR response status:", response.status)
      console.log("OCR response ok:", response.ok)

      const responseText = await response.text()
      console.log("Raw OCR response text:", responseText)

      if (!response.ok) {
        let errorMessage = "OCR text extraction failed."

        try {
          const errorData = JSON.parse(responseText)
          console.log("OCR error response JSON:", errorData)
          errorMessage = errorData.detail || errorMessage
        } catch {
          errorMessage = responseText || errorMessage
        }

        throw new Error(errorMessage)
      }

      let data: any

      try {
        data = JSON.parse(responseText)
      } catch {
        throw new Error("Backend returned response, but it was not valid JSON.")
      }

      console.log("GLM OCR response:", data)

      setOcrJson(data)

      const extractedText =
        data?.json_result
          ?.map((item: any) => item.content)
          .filter(Boolean)
          .join("\n\n") || ""

      if (extractedText) {
        setOcrText(extractedText)
      } else {
        setOcrText(JSON.stringify(data, null, 2))
      }
    } catch (err) {
      console.error("OCR frontend error:", err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Something went wrong while extracting OCR text.")
      }
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div style={{ maxWidth: "1000px" }}>
      <h2>Image Processing</h2>

      <div style={{ marginTop: "20px" }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>

      <div style={{ marginTop: "20px" }}>
          <label
            htmlFor="model-prompt"
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "bold",
            }}
          >
            Prompt to Model
          </label>
          
          <textarea
            id="model-prompt"
            value={modelPrompt}
            onChange={(event) => setModelPrompt(event.target.value)}
            placeholder="Example: Extract the best by date"
            rows={5}
            style={{
              width: "100%",
              maxWidth: "700px",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #555",
              resize: "vertical",
              fontSize: "14px",
            }}
          />
      </div>

      {selectedFile && (
        <p style={{ marginTop: "12px" }}>
          Selected image: <strong>{selectedFile.name}</strong>
        </p>
      )}

      <div
        style={{
          display: "flex",
          gap: "16px",
          marginTop: "16px",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={handleRgbToGbr}
          disabled={isProcessing}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: isProcessing ? "not-allowed" : "pointer",
          }}
        >
          {isProcessing ? "Processing..." : "Convert RGB to GBR"}
        </button>

        <button
          type="button"
          onClick={handleOcrExtraction}
          disabled={isProcessing}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: isProcessing ? "not-allowed" : "pointer",
          }}
        >
          {isProcessing ? "Processing..." : "OCR Image Text Extraction"}
        </button>
      </div>

      {error && (
        <p style={{ color: "red", marginTop: "16px" }}>
          {error}
        </p>
      )}

      <div
        style={{
          display: "flex",
          gap: "24px",
          marginTop: "28px",
          flexWrap: "wrap",
        }}
      >
        {rawPreviewUrl && (
          <div>
            <h3>Raw Image with OCR Boxes</h3>

            <div
              style={{
                position: "relative",
                width: "350px",
                maxWidth: "100%",
              }}
            >
              <img
                ref={imageRef}
                src={rawPreviewUrl}
                alt="Raw input"
                onLoad={drawOcrBoxes}
                style={{
                  width: "350px",
                  maxWidth: "100%",
                  borderRadius: "10px",
                  border: "1px solid #444",
                  display: "block",
                }}
              />

              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  cursor: "pointer",
                }}
              />
            </div>
          </div>
        )}

        {processedImageUrl && (
          <div>
            <h3>GBR Output Image</h3>
            <img
              src={processedImageUrl}
              alt="GBR output"
              style={{
                width: "350px",
                maxWidth: "100%",
                borderRadius: "10px",
                border: "1px solid #444",
              }}
            />
          </div>
        )}

        <div style={{ width: "400px", maxWidth: "100%" }}>
          <h3>GLM OCR Extracted Text</h3>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              border: "1px solid #444",
              borderRadius: "10px",
              padding: "16px",
              minHeight: "150px",
              background: "#111",
              color: "#fff",
              overflow: "auto",
            }}
          >
            {ocrText || "No OCR output yet"}
          </pre>
        </div>
      </div>

      <div style={{ marginTop: "28px" }}>
        <h3>Full OCR JSON Response</h3>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            border: "1px solid #444",
            borderRadius: "10px",
            padding: "16px",
            maxHeight: "400px",
            overflow: "auto",
            background: "#111",
            color: "#fff",
          }}
        >
          {ocrJson ? JSON.stringify(ocrJson, null, 2) : "No JSON response yet"}
        </pre>
      </div>
    </div>
  )
}