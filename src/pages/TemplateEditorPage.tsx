import { useEffect, useState } from 'react'
import { Layout } from '../components/Layout'
import { CardPreview } from '../components/CardPreview'
import { useAppStore } from '../store/useAppStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { colorLibrary } from '../data/colorLibrary'
import { fontLibrary, categoryNames } from '../data/fontLibrary'
import * as storage from '../utils/storage'
import type { Template } from '../types'

const emptyTemplate: () => Template = () => ({
  id: '',
  name: '',
  description: '',
  canvasWidth: 1080,
  canvasHeight: 1920,
  fontFamily: 'Noto Sans SC',
  fontSize: 20,
  textColor: 'C17-800',
  bold: false,
  italic: false,
  lineHeight: 1.8,
  paragraphSpacing: 12,
  firstLineIndent: 40,
  letterSpacing: 0.5,
  textAlign: 'left',
  backgroundColor: 'C17-050',
  paddingHorizontal: 60,
  paddingVertical: 80,
  createdAt: Date.now(),
  updatedAt: Date.now(),
})

export function TemplateEditorPage() {
  const { navigate } = useAppStore()
  const { templates, save, remove } = useTemplateStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState<Template>(emptyTemplate)

  // Preview text
  const previewText = '夜风吹过窗台，他翻开那本泛黄的日记。\n\n"原来你一直在这里。"\n\n雨水打湿了字迹，却抹不去那些年的记忆。'

  useEffect(() => {
    if (!selectedId && templates.length > 0) {
      setSelectedId(templates[0].id)
    }
  }, [templates])

  useEffect(() => {
    if (selectedId) {
      const t = templates.find(t => t.id === selectedId)
      if (t) setForm({ ...t })
    }
  }, [selectedId])

  function updateField<K extends keyof Template>(key: K, value: Template[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    if (selectedId) {
      await save({ ...form, id: selectedId, updatedAt: Date.now() })
    } else {
      const t = { ...form, id: storage.generateId(), createdAt: Date.now(), updatedAt: Date.now() }
      await save(t)
      setSelectedId(t.id)
    }
  }

  async function handleNew() {
    setSelectedId(null)
    setForm(emptyTemplate())
  }

  async function handleDelete() {
    if (selectedId) {
      await remove(selectedId)
      setSelectedId(null)
    }
  }

  function resolveHex(colorId: string): string {
    const e = colorLibrary.get(colorId)
    return e ? e.hex : colorId
  }

  const categories = [...new Set(fontLibrary.map(f => f.category))]

  return (
    <Layout title="模板编辑器" onBack={() => navigate('home')}>
      {/* Template selector */}
      <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
        {templates.map(t => (
          <button
            key={t.id}
            className={`card px-3 py-1.5 text-sm cursor-pointer border-none whitespace-nowrap`}
            style={{
              color: 'var(--color-text-darkest)',
              outline: selectedId === t.id ? '2px solid var(--color-text-darkest)' : '2px solid transparent',
            }}
            onClick={() => setSelectedId(t.id)}
          >
            {t.name}
          </button>
        ))}
        <button className="btn btn-ghost text-sm whitespace-nowrap" onClick={handleNew}>+ 新建</button>
      </div>

      {/* Form */}
      <div className="mt-4 space-y-5">
        {/* Name */}
        <div>
          <label className="label">模板名称</label>
          <input className="input" value={form.name} onChange={e => updateField('name', e.target.value)} placeholder="我的模板" />
        </div>

        {/* Canvas Size */}
        <div>
          <label className="label">输出尺寸 (px)</label>
          <div className="flex gap-3">
            <input className="input" type="number" value={form.canvasWidth} onChange={e => updateField('canvasWidth', Number(e.target.value))} placeholder="宽度" />
            <span className="self-center" style={{ color: 'var(--color-text-secondary)' }}>x</span>
            <input className="input" type="number" value={form.canvasHeight} onChange={e => updateField('canvasHeight', Number(e.target.value))} placeholder="高度" />
          </div>
        </div>

        {/* Font */}
        <div>
          <label className="label">字体</label>
          <select className="input" value={form.fontFamily} onChange={e => updateField('fontFamily', e.target.value)}>
            {categories.map(cat => (
              <optgroup key={cat} label={categoryNames[cat] || cat}>
                {fontLibrary.filter(f => f.category === cat).map(f => (
                  <option key={f.name} value={f.name}>{f.name}{!f.commercial ? ' (需授权)' : ''}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">字号 (px)</label>
            <input className="input" type="number" value={form.fontSize} onChange={e => updateField('fontSize', Number(e.target.value))} />
          </div>
          <div>
            <label className="label">字色 (色号)</label>
            <div className="flex gap-2 items-center">
              <input className="input" value={form.textColor} onChange={e => updateField('textColor', e.target.value)} placeholder="C17-800" />
              <span className="w-6 h-6 rounded-full border shrink-0" style={{ backgroundColor: resolveHex(form.textColor), borderColor: 'var(--color-border)' }} />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-body)' }}>
            <input type="checkbox" checked={form.bold} onChange={e => updateField('bold', e.target.checked)} />
            加粗
          </label>
          <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-body)' }}>
            <input type="checkbox" checked={form.italic} onChange={e => updateField('italic', e.target.checked)} />
            斜体
          </label>
        </div>

        {/* Paragraph */}
        <div>
          <label className="label">段落格式</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">行高</label>
              <input className="input" type="number" step="0.1" min="1" max="3" value={form.lineHeight} onChange={e => updateField('lineHeight', Number(e.target.value))} />
            </div>
            <div>
              <label className="label">段间距 (px)</label>
              <input className="input" type="number" value={form.paragraphSpacing} onChange={e => updateField('paragraphSpacing', Number(e.target.value))} />
            </div>
            <div>
              <label className="label">首行缩进 (px)</label>
              <input className="input" type="number" value={form.firstLineIndent} onChange={e => updateField('firstLineIndent', Number(e.target.value))} />
            </div>
            <div>
              <label className="label">字间距 (px)</label>
              <input className="input" type="number" step="0.1" value={form.letterSpacing} onChange={e => updateField('letterSpacing', Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div>
          <label className="label">对齐</label>
          <select className="input" value={form.textAlign} onChange={e => updateField('textAlign', e.target.value as Template['textAlign'])}>
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
            <option value="justify">两端对齐</option>
          </select>
        </div>

        {/* Background */}
        <div>
          <label className="label">卡片背景色 (色号)</label>
          <div className="flex gap-2 items-center">
            <input className="input" value={form.backgroundColor} onChange={e => updateField('backgroundColor', e.target.value)} placeholder="C17-050" />
            <span className="w-6 h-6 rounded-full border shrink-0" style={{ backgroundColor: resolveHex(form.backgroundColor), borderColor: 'var(--color-border)' }} />
          </div>
        </div>

        {/* Padding */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">左右边距 (px)</label>
            <input className="input" type="number" value={form.paddingHorizontal} onChange={e => updateField('paddingHorizontal', Number(e.target.value))} />
          </div>
          <div>
            <label className="label">上下边距 (px)</label>
            <input className="input" type="number" value={form.paddingVertical} onChange={e => updateField('paddingVertical', Number(e.target.value))} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button className="btn btn-primary flex-1" onClick={handleSave}>
            保存模板
          </button>
          {selectedId && (
            <button className="btn btn-ghost" onClick={handleDelete}>
              删除
            </button>
          )}
        </div>

        {/* Preview */}
        <div>
          <label className="label mb-2">实时预览</label>
          <div className="card overflow-hidden" style={{ maxHeight: '400px' }}>
            <div className="scale-[0.3] origin-top-left" style={{ width: `${form.canvasWidth * 3.33}px`, height: `${form.canvasHeight * 3.33}px` }}>
              <CardPreview
                text={previewText}
                template={form}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
