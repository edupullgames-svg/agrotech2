'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ImagePlus, UploadCloud, X, Camera } from 'lucide-react'

interface ImageUploadProps {
  value?: string | null
  onChange: (url: string | null) => void
  className?: string
  label?: string
  hint?: string
}

// Reads a file from the user's device, resizes/compresses it with a canvas, and
// returns a base64 data URL. Compression keeps the encoded string small enough
// to store directly in the database (image_url) without an external service.
async function fileToCompressedDataUrl(
  file: File,
  maxDimension = 1280,
  quality = 0.8,
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })

  // GIFs would lose animation through canvas re-encode; keep them as-is.
  if (file.type === 'image/gif') return dataUrl

  return new Promise<string>((resolve) => {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      let { width, height } = img
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width)
          width = maxDimension
        } else {
          width = Math.round((width * maxDimension) / height)
          height = maxDimension
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

export function ImageUpload({
  value,
  onChange,
  className,
  label = 'Product photo',
  hint = 'Upload a clear photo from your device. JPG, PNG or WEBP up to 8MB.',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [processing, setProcessing] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  async function processFile(file: File) {
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Image is too large. Maximum size is 8MB.')
      return
    }
    setProcessing(true)
    try {
      const dataUrl = await fileToCompressedDataUrl(file)
      onChange(dataUrl)
      toast.success('Photo added')
    } catch {
      toast.error('Could not process image. Please try another photo.')
    } finally {
      setProcessing(false)
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className={cn('space-y-2', className)}>
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value ? (
        <div className="group relative overflow-hidden rounded-xl border border-border">
          <div className="relative aspect-[4/3] w-full bg-muted">
            <Image
              src={value || '/placeholder.svg'}
              alt="Uploaded preview"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 480px"
              unoptimized
            />
          </div>
          <div className="absolute right-2 top-2 flex gap-2">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="h-8 w-8 shadow"
              onClick={() => inputRef.current?.click()}
              aria-label="Replace image"
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="destructive"
              className="h-8 w-8 shadow"
              onClick={() => onChange(null)}
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {processing && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Spinner className="h-6 w-6 text-primary" />
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFiles(e.dataTransfer.files)
          }}
          className={cn(
            'flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 text-center transition-colors hover:border-primary/60 hover:bg-muted/50',
            dragOver && 'border-primary bg-primary/5',
          )}
        >
          {processing ? (
            <>
              <Spinner className="mb-3 h-7 w-7 text-primary" />
              <p className="text-sm font-medium text-foreground">Processing...</p>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <UploadCloud className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Tap to upload or drag a photo here</p>
              <p className="mt-1 text-xs text-muted-foreground text-pretty">{hint}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    inputRef.current?.click()
                  }}
                >
                  <ImagePlus className="mr-1.5 h-4 w-4" />
                  Choose file
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    cameraRef.current?.click()
                  }}
                >
                  <Camera className="mr-1.5 h-4 w-4" />
                  Camera
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
