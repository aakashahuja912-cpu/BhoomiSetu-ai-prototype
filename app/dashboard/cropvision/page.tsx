'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, ScanLine, Upload, X, Wheat } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { ScanResultCard } from '@/components/cropvision/result-card'
import { useDashboard } from '@/components/dashboard/context'
import { PageHeader, SeedBadge } from '@/components/dashboard/ui'
import { Badge, Card, Note, healthTone } from '@/components/ui/kit'
import { CROPS, type CropId } from '@/lib/data/up'
import {
  type ClassificationResult,
  LEAF_SAMPLES,
  type LeafSample,
  classifyLeaf,
  extractLeafFeatures,
} from '@/lib/engines/cropvision'
import { inr } from '@/lib/format'
import { cn } from '@/lib/utils'

type Phase = 'idle' | 'scanning' | 'done'

const CANVAS_SIZE = 256

const scanTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

export default function CropVisionPage() {
  const { farmer, scan, recordScan, scans } = useDashboard()
  const [cropId, setCropId] = useState<CropId>(farmer.crop)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [imageName, setImageName] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<ClassificationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [fieldSummary, setFieldSummary] = useState<{
    samples: number
    affected: number
    topCondition: string
    averageConfidence: number
  } | null>(null)
  const [fieldScanning, setFieldScanning] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const fieldInputRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)
  const runIdRef = useRef(0)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const clearImage = useCallback(() => {
    runIdRef.current++
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImageSrc(null)
    setImageName('')
    setResult(null)
    setPhase('idle')
    setError(null)
  }, [])

  // Follow the active farmer profile's crop, the same way the other modules do.
  useEffect(() => {
    setCropId(farmer.crop)
    clearImage()
  }, [farmer.crop, clearImage])

  const analyse = useCallback(async (src: string, nextCrop: CropId) => {
    const runId = ++runIdRef.current
    setPhase('scanning')
    setError(null)
    setResult(null)

    try {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('That image could not be read. Try a JPG or PNG photo.'))
        image.src = src
      })

      const canvas = document.createElement('canvas')
      canvas.width = CANVAS_SIZE
      canvas.height = CANVAS_SIZE
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('Your browser blocked image analysis.')
      context.drawImage(image, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
      const pixels = context.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE)

      const features = extractLeafFeatures(pixels)
      const classification = classifyLeaf(nextCrop, features)

      // let the scan sweep finish so the interaction reads as work, not a flicker
      await new Promise((resolve) => setTimeout(resolve, 1250))
      if (runId !== runIdRef.current) return

      setResult(classification)
      setPhase('done')
      void recordScan({
        cropId: nextCrop,
        conditionName: classification.condition.name,
        confidence: classification.confidence,
        healthScore: classification.condition.healthScore,
      })
    } catch (caught) {
      if (runId !== runIdRef.current) return
      setError(caught instanceof Error ? caught.message : 'Something went wrong while reading the photo.')
      setPhase('idle')
    }
  }, [recordScan])

  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Choose a JPG or PNG leaf photo.')
      return
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    setImageSrc(url)
    setImageName(file.name)
    void analyse(url, cropId)
  }

  const handleSample = (sample: LeafSample) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setCropId(sample.cropId)
    setImageSrc(sample.image)
    setImageName(sample.title)
    void analyse(sample.image, sample.cropId)
  }

  const analyseFieldSamples = async (files: FileList | null) => {
    const selected = Array.from(files ?? [])
    if (!selected.length) return
    if (selected.length > 12) {
      setError('Choose up to 12 photos from different parts of the field.')
      return
    }
    if (selected.some((file) => !file.type.startsWith('image/'))) {
      setError('Choose image files only (JPG or PNG).')
      return
    }

    setFieldScanning(true)
    setFieldSummary(null)
    setError(null)
    try {
      const results = await Promise.all(selected.map(async (file) => {
        const url = URL.createObjectURL(file)
        try {
          const image = new Image()
          await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve()
            image.onerror = () => reject(new Error('One photo could not be read. Try JPG or PNG images.'))
            image.src = url
          })
          const canvas = document.createElement('canvas')
          canvas.width = CANVAS_SIZE
          canvas.height = CANVAS_SIZE
          const context = canvas.getContext('2d', { willReadFrequently: true })
          if (!context) throw new Error('Your browser blocked image analysis.')
          context.drawImage(image, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
          return classifyLeaf(cropId, extractLeafFeatures(context.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE)))
        } finally {
          URL.revokeObjectURL(url)
        }
      }))
      const counts = new Map<string, { count: number; confidence: number }>()
      for (const item of results) {
        if (item.condition.kind === 'healthy') continue
        const entry = counts.get(item.condition.name) ?? { count: 0, confidence: 0 }
        entry.count += 1
        entry.confidence += item.confidence
        counts.set(item.condition.name, entry)
      }
      const common = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0]
      setFieldSummary({
        samples: results.length,
        affected: results.filter((item) => item.condition.kind !== 'healthy').length,
        topCondition: common?.[0] ?? 'No disease signature in samples',
        averageConfidence: common ? Math.round(common[1].confidence / common[1].count) : 0,
      })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not analyse these field photos.')
    } finally {
      setFieldScanning(false)
    }
  }

  const crop = CROPS[cropId]
  const cropMatchesFarmer = cropId === farmer.crop
  const sentToTwin = Boolean(
    cropMatchesFarmer &&
      scan &&
      result &&
      scan.cropId === cropId &&
      scan.conditionName === result.condition.name &&
      scan.confidence === result.confidence,
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CropVision · फसल दृष्टि"
        title="Read the leaf before the field pays for it."
        description="Upload a leaf photo for an on-device estimate of the crop profile, disease risk score and suggested care. The prototype uses colour patterns, not a trained vision model; confirm results with a local agricultural expert."
      >
        <SeedBadge />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
              <div>
                <p className="text-xs font-semibold">Crop context · auto-filled</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{crop.name} · {crop.hindi}</p>
              </div>
              <Badge tone="muted">Farmer profile</Badge>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                handleFile(event.dataTransfer.files?.[0])
              }}
              className={cn(
                'relative mt-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed transition-colors',
                dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/50',
              )}
            >
              {imageSrc ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageSrc}
                    alt={imageName ? `Leaf photo: ${imageName}` : 'Uploaded leaf photo'}
                    className="absolute inset-0 size-full object-cover"
                  />
                  <AnimatePresence>
                    {phase === 'scanning' ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-background/25"
                        aria-live="polite"
                      >
                        <motion.div
                          className="absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-primary/45 to-transparent"
                          initial={{ top: '-18%' }}
                          animate={{ top: ['-18%', '108%'] }}
                          transition={{ duration: 1.25, repeat: Infinity, ease: 'linear' }}
                        />
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-2.5 py-1 text-[11px] font-semibold">
                          <ScanLine className="size-3.5 text-primary" aria-hidden="true" />
                          Reading colour signature…
                        </span>
                        <span aria-hidden="true" className="absolute top-4 left-4 size-6 border-t-2 border-l-2 border-primary/70" />
                        <span aria-hidden="true" className="absolute top-4 right-4 size-6 border-t-2 border-r-2 border-primary/70" />
                        <span aria-hidden="true" className="absolute bottom-4 left-4 size-6 border-b-2 border-l-2 border-primary/70" />
                        <span aria-hidden="true" className="absolute right-4 bottom-4 size-6 border-r-2 border-b-2 border-primary/70" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  {phase !== 'scanning' ? (
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove photo"
                      className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full border border-border bg-card/90 text-foreground transition-colors hover:bg-muted"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  ) : null}
                  {phase === 'done' ? (
                    <span className="absolute bottom-3 left-3 rounded-full border border-border bg-card/90 px-2.5 py-1 text-[11px] font-medium">
                      {imageName}
                    </span>
                  ) : null}
                </>
              ) : (
                <div className="px-6 py-8 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-border bg-card text-primary">
                    <ImagePlus className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold">Drop a leaf photo here</p>
                  <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                    JPG or PNG, close-up, even daylight. The photo is analysed on this device and
                    never uploaded.
                  </p>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="leaf-file"
              type="file"
              accept="image/*"
              aria-label="Upload a leaf photo"
              tabIndex={-1}
              className="sr-only"
              onChange={(event) => {
                handleFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Upload className="size-4" aria-hidden="true" />
                Upload a photo
              </button>
              {imageSrc ? (
                <button
                  type="button"
                  onClick={clearImage}
                  className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
                >
                  Clear
                </button>
              ) : null}
            </div>

            {error ? (
              <div className="mt-4">
                <Note tone="clay">{error}</Note>
              </div>
            ) : null}

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                Or try a sample leaf
              </p>
              <div className="mt-3 grid gap-2">
                {LEAF_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSample(sample)}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-background/60 p-2 text-left transition-colors hover:border-primary/40 hover:bg-muted/60"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sample.image}
                      alt=""
                      className="size-12 shrink-0 rounded-lg object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">
                        {sample.title}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {sample.hint}
                      </span>
                    </span>
                    <ScanLine
                      className="size-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                <Wheat className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Sample across the whole field</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Select up to 12 close-up crop photos from different rows and field edges. The detector compares samples on this device; one wide field photo cannot reliably show leaf symptoms.
                </p>
              </div>
            </div>
            <input
              ref={fieldInputRef}
              type="file"
              accept="image/*"
              multiple
              aria-label="Choose up to 12 crop photos from across the field"
              className="sr-only"
              onChange={(event) => {
                void analyseFieldSamples(event.target.files)
                event.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => fieldInputRef.current?.click()}
              disabled={fieldScanning}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60"
            >
              <Upload className="size-4" aria-hidden="true" />
              {fieldScanning ? 'Comparing samples…' : 'Choose field photos'}
            </button>
            {fieldSummary ? (
              <div className="mt-4 rounded-xl border border-border bg-background/60 p-4" aria-live="polite">
                <p className="text-xs font-semibold">Field sample summary · {fieldSummary.samples} photos</p>
                <p className="mt-2 text-sm">Most common signal: <strong>{fieldSummary.topCondition}</strong></p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fieldSummary.affected} of {fieldSummary.samples} samples showed a disease-like colour pattern.
                  {fieldSummary.averageConfidence ? ` Demo confidence: ${fieldSummary.averageConfidence}%.` : ''}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  This is a sample-based screening estimate, not a field-wide diagnosis. Check plants across the plot and confirm with your local KVK or agronomist before treatment.
                </p>
              </div>
            ) : null}
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Crop context</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3.5">
              <div>
                <dt className="text-[11px] text-muted-foreground">Comfort band</dt>
                <dd className="num mt-0.5 text-sm font-semibold">
                  {crop.temp[0]}–{crop.temp[1]}°C
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Cold-store set-point</dt>
                <dd className="num mt-0.5 text-sm font-semibold">
                  {crop.storageTemp[0]}–{crop.storageTemp[1]}°C
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Shelf life</dt>
                <dd className="num mt-0.5 text-sm font-semibold">
                  {crop.ambientShelfDays}d ambient · {crop.coldShelfDays}d cold
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Reference price</dt>
                <dd className="num mt-0.5 text-sm font-semibold">{inr(crop.referencePrice)}/qtl</dd>
              </div>
            </dl>
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
              {crop.priceBasis}. {crop.harvestNote}
            </p>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7" aria-live="polite">
          {phase === 'scanning' ? (
            <Card className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 animate-pulse place-items-center rounded-xl border border-border bg-background text-primary">
                  <ScanLine className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Analysing the leaf…</p>
                  <p className="text-xs text-muted-foreground">
                    Checking leaf colour patterns for the {crop.name.toLowerCase()} profile
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {[100, 82, 64].map((width) => (
                  <div
                    key={width}
                    className="relative h-3 overflow-hidden rounded-full bg-muted"
                    style={{ width: `${width}%` }}
                  >
                    <div className="shimmer absolute inset-0 overflow-hidden" />
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {phase !== 'scanning' && result ? (
            <>
              <ScanResultCard result={result} cropName={crop.name} sentToTwin={sentToTwin} />
              {!cropMatchesFarmer ? (
                <Note tone="gold">
                  <strong className="font-semibold">Not applied to your Digital Twin yet.</strong>{' '}
                  This scan is saved for {crop.name}, while your active profile ({farmer.name})
                  grows {CROPS[farmer.crop].name}. Switch to a {crop.name} profile in the top bar to
                  see it in the chain.
                </Note>
              ) : null}
              <Note tone="muted">
                A scan is held against the crop it was run on. Switch the farmer profile in the top
                bar and the scan stays only when the crop matches. Re-scan after rain or a week of
                fog — lesions move fast.
              </Note>
            </>
          ) : null}

          {phase !== 'scanning' && !result ? (
            <Card className="p-6 md:p-8">
              <span className="grid size-12 place-items-center rounded-2xl border border-border bg-background text-primary">
                <ScanLine className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold">No scan on file yet</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                The crop context is taken from your farmer profile, so there is no crop picker here.
                Add a close-up leaf photo to get a demo risk estimate, likely condition and suggested
                care steps. The prototype does not identify crop species from the image.
              </p>
              <ol className="mt-6 grid gap-3 sm:grid-cols-3">
                {['Choose the crop', 'Add a leaf photo', 'Read the evidence'].map((step, index) => (
                  <li key={step} className="rounded-xl border border-border bg-background/60 p-4">
                    <span className="num text-[11px] font-bold text-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="mt-1 text-sm font-semibold">{step}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <Note tone="gold">
                  CropVision is a demonstration classifier. It reads colour signatures on your
                  device and is transparent about it — always confirm a suspected disease locally
                  before spending on treatment.
                </Note>
              </div>
            </Card>
          ) : null}

          {scans.length > 0 ? (
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Saved scans</h2>
                <span className="text-[11px] text-muted-foreground">
                  Kept in your account · {scans.length} of the latest 8
                </span>
              </div>
              <ul className="mt-2 divide-y divide-border">
                {scans.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {CROPS[item.cropId].name} · {item.conditionName}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {scanTime.format(new Date(item.createdAt))} · {item.confidence}% confidence
                      </span>
                    </span>
                    <Badge tone={healthTone(item.healthScore)}>
                      Health {item.healthScore}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
