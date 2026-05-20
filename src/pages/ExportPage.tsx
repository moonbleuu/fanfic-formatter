import { useRef, useCallback } from 'react'
import { Layout } from '../components/Layout'
import { CardPreview } from '../components/CardPreview'
import { useAppStore } from '../store/useAppStore'
import { useEditorStore } from '../store/useEditorStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { toPng } from 'html-to-image'
import JSZip from 'jszip'

export function ExportPage() {
  const { navigate } = useAppStore()
  const { project } = useEditorStore()
  const { getById, templates } = useTemplateStore()
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  if (!project || project.cards.length === 0) {
    return (
      <Layout title="导出" onBack={() => navigate('home')}>
        <p className="mt-8 text-center" style={{ color: 'var(--color-text-secondary)' }}>没有可导出的卡片</p>
      </Layout>
    )
  }

  const template = project.templateId ? getById(project.templateId) : templates[0]
  const effectiveTemplate = template ?? templates[0]

  const handleExportSingle = useCallback(async (index: number) => {
    const el = cardRefs.current[index]
    if (!el) return
    const dataUrl = await toPng(el, { pixelRatio: 3, cacheBust: true })
    const link = document.createElement('a')
    link.download = `卡片-${index + 1}.png`
    link.href = dataUrl
    link.click()
  }, [])

  const handleExportAll = useCallback(async () => {
    const zip = new JSZip()
    for (let i = 0; i < project.cards.length; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const dataUrl = await toPng(el, { pixelRatio: 3, cacheBust: true })
      const base64 = dataUrl.split(',')[1]
      zip.file(`卡片-${i + 1}.png`, base64, { base64: true })
    }
    const blob = await zip.generateAsync({ type: 'blob' })
    const link = document.createElement('a')
    link.download = `${project.name}-卡片包.zip`
    link.href = URL.createObjectURL(blob)
    link.click()
    URL.revokeObjectURL(link.href)
  }, [project])

  return (
    <Layout title="导出" onBack={() => navigate('editor')}>
      <div className="mt-4 flex gap-3">
        <button className="btn btn-primary flex-1" onClick={handleExportAll}>
          批量导出 ZIP
        </button>
      </div>

      <p className="text-xs mt-3" style={{ color: 'var(--color-text-secondary)' }}>
        共 {project.cards.length} 张卡片 · 点击单张可单独下载
      </p>

      <div className="mt-4 space-y-6">
        {project.cards.map((card, i) => (
          <div key={card.id}>
            <div className="flex items-center justify-between mb-1">
              <span className="label mb-0">第 {i + 1} 张</span>
              <button className="btn btn-ghost text-xs p-1 min-w-0" onClick={() => handleExportSingle(i)}>
                下载
              </button>
            </div>
            <div className="card overflow-hidden">
              {/* Scaled preview */}
              <div className="scale-[0.3] origin-top-left" style={{ width: `${effectiveTemplate.canvasWidth * 3.33}px`, height: `${effectiveTemplate.canvasHeight * 3.33}px` }}>
                <CardPreview
                  ref={el => { cardRefs.current[i] = el }}
                  text={card.text}
                  template={effectiveTemplate}
                  override={card.overrideJson ? JSON.parse(card.overrideJson) : null}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
