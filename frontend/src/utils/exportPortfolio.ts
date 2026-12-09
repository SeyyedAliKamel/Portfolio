import { jsPDF } from 'jspdf'
import { domToCanvas } from 'modern-screenshot'

export type ExportFormat = 'png' | 'pdf'

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}

async function waitForDocumentReady(doc: Document): Promise<void> {
  if (doc.fonts && doc.fonts.ready) {
    try {
      await Promise.race([
        doc.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 2000)),
      ])
    } catch {
      // ignore font readiness failures
    }
  }

  const imgs = Array.from(doc.querySelectorAll('img'))
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          const done = () => resolve()
          img.addEventListener('load', done, { once: true })
          img.addEventListener('error', done, { once: true })
          window.setTimeout(done, 2500)
        }),
    ),
  )

  // Allow animated canvas backgrounds and CSS transitions to paint frames
  await new Promise((resolve) => window.setTimeout(resolve, 480))
}

function resolveBodyBgColor(doc: Document): string {
  const win = doc.defaultView
  if (!win) return '#0b0b0d'
  const bodyBg = win.getComputedStyle(doc.body).backgroundColor
  if (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent') {
    return bodyBg
  }
  const htmlBg = win.getComputedStyle(doc.documentElement).backgroundColor
  if (htmlBg && htmlBg !== 'rgba(0, 0, 0, 0)' && htmlBg !== 'transparent') {
    return htmlBg
  }
  return '#0b0b0d'
}

export async function downloadPortfolioAs(
  htmlContent: string,
  baseFilename: string,
  format: ExportFormat,
): Promise<void> {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.left = '-12000px'
  iframe.style.top = '0'
  iframe.style.width = '1200px'
  iframe.style.height = '1800px'
  iframe.style.border = '0'
  iframe.style.pointerEvents = 'none'
  iframe.style.opacity = '1'
  iframe.style.zIndex = '-1'
  document.body.appendChild(iframe)

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => resolve(), 3500)
      iframe.onload = () => {
        window.clearTimeout(timeout)
        resolve()
      }
      iframe.onerror = () => {
        window.clearTimeout(timeout)
        reject(new Error('Failed to load portfolio preview frame'))
      }
      iframe.srcdoc = htmlContent
    })

    const doc = iframe.contentDocument
    if (!doc || !doc.documentElement) {
      throw new Error('Portfolio document unavailable for export')
    }

    await waitForDocumentReady(doc)

    const captureWidth = 1200
    const captureHeight = Math.max(
      doc.documentElement.scrollHeight,
      doc.body ? doc.body.scrollHeight : 0,
      900,
    )
    iframe.style.height = `${captureHeight}px`
    // Allow layout & resize listeners (e.g. background animation canvases) to fill full height
    await new Promise((resolve) => window.setTimeout(resolve, 260))

    const bgColor = resolveBodyBgColor(doc)
    const canvas = await domToCanvas(doc.documentElement, {
      scale: 2,
      width: captureWidth,
      height: captureHeight,
      backgroundColor: bgColor,
      fetch: {
        requestInit: { credentials: 'include' },
      },
    })

    const safeName = (baseFilename || 'portfolio').replace(/[^A-Za-z0-9_.-]+/g, '-')

    if (format === 'png') {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b)
          else reject(new Error('Failed to encode PNG image'))
        }, 'image/png')
      })
      triggerBlobDownload(blob, `${safeName}.png`)
      return
    }

    // Export cleanly paginated A4 PDF while preserving exact theme aspect ratio
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const renderedImgHeight = (canvas.height * pageWidth) / canvas.width
    const imgData = canvas.toDataURL('image/png')

    let remainingHeight = renderedImgHeight
    let yPosition = 0
    let pageIndex = 0

    while (remainingHeight > 0 || pageIndex === 0) {
      if (pageIndex > 0) {
        pdf.addPage()
      }
      pdf.addImage(imgData, 'PNG', 0, yPosition, pageWidth, renderedImgHeight, undefined, 'FAST')
      remainingHeight -= pageHeight
      yPosition -= pageHeight
      pageIndex += 1
    }

    pdf.save(`${safeName}.pdf`)
  } finally {
    iframe.remove()
  }
}
