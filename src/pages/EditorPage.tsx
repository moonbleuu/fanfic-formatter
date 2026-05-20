import { useEffect, useRef, useState } from 'react'
import { Layout } from '../components/Layout'
import { CardPreview } from '../components/CardPreview'
import { useAppStore } from '../store/useAppStore'
import { useEditorStore } from '../store/useEditorStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { toPng } from 'html-to-image'
import JSZip from 'jszip'

export function EditorPage() {
  const { navigate } = useAppStore()
  const { templates, getById } = useTemplateStore()
  const {
    project, loading, loadProject, setRawText, split, saveProject, modifiedCardIndex,
    updateCardText, setModifiedCard, deleteCard,
    updateProject,
  } = useEditorStore()

  const { currentProjectId } = useAppStore()
  const [tab, setTab] = useState<'input' | 'cards'>('input')
  const [charSlider, setCharSlider] = useState(250)
  const [editingCardText, setEditingCardText] = useState('')

  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (currentProjectId) {
      loadProject(currentProjectId)
    }
  }, [currentProjectId])

  useEffect(() => {
    if (project) setCharSlider(project.targetCharsPerCard)
  }, [project?.targetCharsPerCard])

  useEffect(() => {
    if (modifiedCardIndex !== null && project?.cards[modifiedCardIndex]) {
      setEditingCardText(project.cards[modifiedCardIndex].text)
    }
  }, [modifiedCardIndex])

  if (loading || !project) {
    return <Layout title="加载中..." onBack={() => navigate('home')}><p>加载中...</p></Layout>
  }

  const p = project
  const currentTemplate = p.templateId ? getById(p.templateId) : templates[0]
  const effectiveTemplate = currentTemplate ?? templates[0]

  function handleSplit() {
    split(charSlider)
    setTab('cards')
  }

  function handleSaveCardText(index: number) {
    updateCardText(index, editingCardText)
    setModifiedCard(null)
  }

  function handleDeleteCard(index: number) {
    deleteCard(index)
    if (modifiedCardIndex === index) setModifiedCard(null)
  }

  async function handleExportSingle(index: number) {
    const el = cardRefs.current[index]
    if (!el) return
    const dataUrl = await toPng(el, { pixelRatio: 3 })
    const link = document.createElement('a')
    link.download = `卡片-${index + 1}.png`
    link.href = dataUrl
    link.click()
  }

  async function handleExportAll() {
    const zip = new JSZip()
    for (let i = 0; i < p.cards.length; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const dataUrl = await toPng(el, { pixelRatio: 3 })
      const base64 = dataUrl.split(',')[1]
      zip.file(`卡片-${i + 1}.png`, base64, { base64: true })
    }
    const blob = await zip.generateAsync({ type: 'blob' })
    const link = document.createElement('a')
    link.download = `${p.name}-卡片包.zip`
    link.href = URL.createObjectURL(blob)
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <Layout title={p.name || '编辑器'} onBack={() => { saveProject(); navigate('home') }}>
      {/* Tabs */}
      <div className="flex gap-4 mt-3 border-b pb-2" style={{ borderColor: 'var(--color-border)' }}>
        <button
          className={`text-sm pb-1 ${tab === 'input' ? 'font-medium' : ''}`}
          style={{ color: tab === 'input' ? 'var(--color-text-darkest)' : 'var(--color-text-secondary)', borderBottom: tab === 'input' ? '2px solid var(--color-text-darkest)' : '2px solid transparent' }}
          onClick={() => setTab('input')}
        >
          输入原文
        </button>
        <button
          className={`text-sm pb-1 ${tab === 'cards' ? 'font-medium' : ''}`}
          style={{ color: tab === 'cards' ? 'var(--color-text-darkest)' : 'var(--color-text-secondary)', borderBottom: tab === 'cards' ? '2px solid var(--color-text-darkest)' : '2px solid transparent' }}
          onClick={() => setTab('cards')}
        >
          卡片预览 ({p.cards.length})
        </button>
      </div>

      {/* Input Tab */}
      {tab === 'input' && (
        <div className="mt-4">
          <textarea
            className="input"
            rows={10}
            placeholder="粘贴或输入正文..."
            value={p.rawText}
            onChange={e => setRawText(e.target.value)}
          />
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            字数: {p.rawText.length}
          </p>

          <div className="mt-4">
            <label className="label">每卡目标字数: {charSlider}</label>
            <input
              type="range"
              min={80}
              max={500}
              value={charSlider}
              onChange={e => setCharSlider(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <button className="btn btn-primary mt-4 w-full" onClick={handleSplit}>
            重新分割
          </button>
        </div>
      )}

      {/* Cards Tab */}
      {tab === 'cards' && (
        <div className="mt-4">
          {/* Template selector */}
          <div className="flex items-center gap-2 mb-4">
            <label className="label mb-0 whitespace-nowrap">模板:</label>
            <select
              className="input py-1.5 flex-1"
              value={p.templateId ?? ''}
              onChange={e => updateProject({ templateId: e.target.value || null })}
            >
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <button className="btn btn-ghost text-sm" onClick={() => navigate('template-editor')}>
              编辑
            </button>
          </div>

          {/* Card list */}
          {p.cards.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>还没有卡片，先去输入原文并分割</p>
            </div>
          ) : (
            <div className="space-y-4">
              {p.cards.map((card, i) => (
                <div key={card.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="label mb-0">第 {i + 1} 张 · {card.text.length} 字</span>
                    <div className="flex gap-1">
                      <button className="btn btn-ghost p-1 min-w-0 text-xs" onClick={() => handleExportSingle(i)}>
                        导出
                      </button>
                      <button className="btn btn-ghost p-1 min-w-0 text-xs" onClick={() => handleDeleteCard(i)}>
                        删除
                      </button>
                    </div>
                  </div>

                  {/* Hidden full-size card for export */}
                  <div className="mb-2 overflow-hidden rounded-lg" style={{ maxHeight: '300px' }}>
                    <div className="scale-[0.25] origin-top-left" style={{ width: `${effectiveTemplate.canvasWidth * 4}px`, height: `${effectiveTemplate.canvasHeight * 4}px` }}>
                      <CardPreview
                        ref={el => { cardRefs.current[i] = el }}
                        text={card.text}
                        template={effectiveTemplate}
                        override={card.overrideJson ? JSON.parse(card.overrideJson) : null}
                      />
                    </div>
                  </div>

                  {/* Expand to edit */}
                  {modifiedCardIndex === i && (
                    <div className="mt-2">
                      <textarea
                        className="input"
                        rows={4}
                        value={editingCardText}
                        onChange={e => setEditingCardText(e.target.value)}
                      />
                      <div className="flex gap-2 mt-2">
                        <button className="btn btn-primary text-sm" onClick={() => handleSaveCardText(i)}>
                          保存
                        </button>
                        <button className="btn btn-ghost text-sm" onClick={() => setModifiedCard(null)}>
                          取消
                        </button>
                      </div>
                    </div>
                  )}
                  {modifiedCardIndex !== i && (
                    <button className="btn btn-ghost text-xs mt-1" onClick={() => setModifiedCard(i)}>
                      编辑文字
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Export all */}
          {p.cards.length > 0 && (
            <div className="flex gap-3 mt-6">
              <button className="btn btn-primary flex-1" onClick={handleExportAll}>
                批量导出 ZIP
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('export')}>
                自定义导出
              </button>
            </div>
          )}
        </div>
      )}
    </Layout>
  )
}
