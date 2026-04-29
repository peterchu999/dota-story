import type { RefObject } from 'react'

type ExportFormat = 'square' | 'vertical' | 'landscape'

const DIMENSIONS: Record<ExportFormat, { width: number; height: number }> = {
  square: { width: 1080, height: 1080 },
  vertical: { width: 1080, height: 1920 },
  landscape: { width: 1920, height: 1080 },
}

export async function exportCard(
  elementRef: RefObject<HTMLDivElement>,
  format: ExportFormat,
  filename?: string
): Promise<void> {
  if (!elementRef.current) throw new Error('Card element not found')

  // Dynamic import keeps html-to-image out of the server bundle
  const { toPng } = await import('html-to-image')
  const { width, height } = DIMENSIONS[format]

  const dataUrl = await toPng(elementRef.current, {
    width,
    height,
    pixelRatio: 2,
    style: { transform: 'scale(1)', transformOrigin: 'top left' },
  })

  const link = document.createElement('a')
  link.download = filename ?? `dotaroll-${format}-${Date.now()}.png`
  link.href = dataUrl
  link.click()
}

export async function copyCardToClipboard(
  elementRef: RefObject<HTMLDivElement>
): Promise<void> {
  if (!elementRef.current) throw new Error('Card element not found')

  const { toPng } = await import('html-to-image')
  const { width, height } = DIMENSIONS.square

  const dataUrl = await toPng(elementRef.current, { width, height, pixelRatio: 2 })
  const blob = await (await fetch(dataUrl)).blob()
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}
