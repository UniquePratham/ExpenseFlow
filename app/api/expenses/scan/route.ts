import { type NextRequest, NextResponse } from "next/server"
import { extractText, parseReceipt } from "@/lib/ocr"

// OCR runs in-process, so give the function room to finish on a large photo.
export const maxDuration = 60
export const runtime = "nodejs"

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/bmp", "image/tiff"]
const MAX_BYTES = 5 * 1024 * 1024

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("receipt")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No receipt image provided" }, { status: 400 })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported image type "${file.type || "unknown"}". Use JPG, PNG, WebP, BMP or TIFF.` },
        { status: 415 }
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image is larger than 5MB" }, { status: 413 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    let rawText = ""
    try {
      rawText = await extractText(buffer)
    } catch (err) {
      const message = err instanceof Error ? err.message : "OCR failed"
      return NextResponse.json(
        { error: `Could not read the image: ${message}` },
        { status: 422 }
      )
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        {
          error: "No text found in the image. Try a sharper, brighter photo of the receipt.",
          confidence: 0,
        },
        { status: 422 }
      )
    }

    const fields = parseReceipt(rawText)

    return NextResponse.json({
      description: fields.description,
      amount: fields.amount,
      date: fields.date,
      category: fields.category,
      merchant: fields.merchant,
      currency: fields.currency,
      confidence: fields.confidence,
      // The raw text is returned so the UI can show what was read and the user
      // can spot a misread instead of trusting a silent guess.
      rawText: fields.rawText,
    })
  } catch (error) {
    console.error("Error scanning receipt:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: `Failed to scan receipt: ${message}` }, { status: 500 })
  }
}
