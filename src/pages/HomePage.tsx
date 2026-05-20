import { useEffect, useState } from 'react'
import { Layout } from '../components/Layout'
import { useAppStore } from '../store/useAppStore'
import { useTemplateStore } from '../store/useTemplateStore'
import { useEditorStore } from '../store/useEditorStore'
import * as storage from '../utils/storage'
import type { Project } from '../types'

export function HomePage() {
  const { navigate, openProject } = useAppStore()
  const { templates, loaded, load: loadTemplates } = useTemplateStore()
  const { newProject } = useEditorStore()
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoaded, setProjectsLoaded] = useState(false)

  useEffect(() => {
    if (!loaded) loadTemplates()
    storage.getAllProjects().then(all => {
      setProjects(all)
      setProjectsLoaded(true)
    })
  }, [])

  async function handleNewProject() {
    if (templates.length === 0) return
    const tpl = templates[0]
    const project = await newProject('未命名项目', tpl.id)
    openProject(project.id)
  }

  async function handleDeleteProject(id: string) {
    await storage.deleteProject(id)
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  return (
    <Layout title="卡片机">
      <div className="flex gap-3 mt-4">
        <button className="btn btn-primary" onClick={handleNewProject}>
          + 新建项目
        </button>
        <button className="btn btn-ghost" onClick={() => navigate('template-editor')}>
          模板管理
        </button>
      </div>

      {/* Projects */}
      <section className="mt-8">
        <h2 className="label mb-3">最近项目</h2>
        {!projectsLoaded ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>加载中...</p>
        ) : projects.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>还没有项目，点击上方新建</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {projects.map(p => (
              <div
                key={p.id}
                className="card p-4 flex items-center justify-between cursor-pointer"
                onClick={() => openProject(p.id)}
              >
                <div>
                  <h3 className="font-medium" style={{ color: 'var(--color-text-darkest)' }}>{p.name}</h3>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                    {p.cards?.length || 0} 张卡片 · {p.rawText.length} 字
                  </p>
                </div>
                <button
                  className="btn btn-ghost p-2 min-w-0 text-xs"
                  onClick={(e) => { e.stopPropagation(); handleDeleteProject(p.id) }}
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Templates */}
      <section className="mt-8">
        <h2 className="label mb-3">模板</h2>
        <div className="flex flex-wrap gap-2">
          {templates.map(t => (
            <button
              key={t.id}
              className="card px-4 py-2 text-sm cursor-pointer border-none"
              style={{ color: 'var(--color-text-darkest)' }}
              onClick={() => navigate('template-editor')}
            >
              {t.name}
            </button>
          ))}
        </div>
      </section>
    </Layout>
  )
}
