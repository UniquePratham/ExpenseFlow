import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("receipt") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString("base64")
    const dataUrl = `data:${file.type};base64,${base64}`

    // Use AI to extract receipt information
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              image: dataUrl,
            },
            {
              type: "text",
              text: `Extract the following information from this receipt and return it as JSON:
              - description: A brief description of what was purchased
              - amount: The total amount (number only, no currency symbols)
              - date: The date in YYYY-MM-DD format
              - category: One of: travel, meals, office_supplies, software, equipment, training, other
              
              Return only valid JSON with these fields. If you can't find a field, use null.`,
            },
          ],
        },
      ],
    })

    // Parse the AI response
    let extractedData
    try {
      extractedData = JSON.parse(text)
    } catch {
      // If parsing fails, return empty data
      extractedData = {}
    }

    return NextResponse.json(extractedData)
  } catch (error) {
    console.error("[v0] Error scanning receipt:", error)
    return NextResponse.json({ error: "Failed to scan receipt" }, { status: 500 })
  }
}
