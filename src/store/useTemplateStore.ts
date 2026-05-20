import { create } from 'zustand'
import type { Template } from '../types'
import * as storage from '../utils/storage'
import { defaultTemplates } from '../data/defaultTemplates'

interface TemplateStore {
  templates: Template[]
  loaded: boolean
  load: () => Promise<void>
  save: (t: Template) => Promise<void>
  remove: (id: string) => Promise<void>
  getById: (id: string) => Template | undefined
}

export const useTemplateStore = create<TemplateStore>((set, get) => ({
  templates: [],
  loaded: false,

  async load() {
    if (get().loaded) return
    let templates = await storage.getAllTemplates()
    // Seed defaults if empty
    if (templates.length === 0) {
      for (const t of defaultTemplates) {
        await storage.saveTemplate(t)
      }
      templates = await storage.getAllTemplates()
    }
    set({ templates, loaded: true })
  },

  async save(template: Template) {
    await storage.saveTemplate(template)
    const templates = await storage.getAllTemplates()
    set({ templates })
  },

  async remove(id: string) {
    await storage.deleteTemplate(id)
    const templates = await storage.getAllTemplates()
    set({ templates })
  },

  getById(id: string) {
    return get().templates.find(t => t.id === id)
  },
}))
