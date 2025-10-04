import { put } from '@vercel/blob'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // Check if BLOB token exists
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: 'File upload service not configured. Please add BLOB_READ_WRITE_TOKEN to environment variables.' },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate image file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only image files (JPG, PNG, GIF, WebP) are allowed' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB for images)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image file too large. Maximum size is 5MB.' },
        { status: 400 }
      )
    }

    // Create organized file path
    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const blobPath = `receipts/${timestamp}-${safeName}`

    // Upload to Vercel Blob
    const blob = await put(blobPath, file, {
      access: 'public',
      contentType: file.type,
    })

    return NextResponse.json({
      url: blob.url,
      filename: safeName,
      size: file.size,
      uploadedAt: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('Error uploading to Blob storage:', error)

    if (error.message?.includes('token')) {
      return NextResponse.json(
        { error: 'Invalid Blob storage token. Please check your configuration.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to upload image. Please try again.' },
      { status: 500 }
    )
  }
}
