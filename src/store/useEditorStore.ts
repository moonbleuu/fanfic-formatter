import { create } from 'zustand'
import type { Project, CardOverride } from '../types'
import * as storage from '../utils/storage'
import { splitText } from '../engines/textSplitter'

interface EditorStore {
  project: Project | null
  modifiedCardIndex: number | null
  loading: boolean

  loadProject: (id: string) => Promise<void>
  newProject: (name: string, templateId: string) => Promise<Project>
  setRawText: (text: string) => void
  split: (targetChars?: number) => void
  updateCardText: (index: number, text: string) => void
  setCardOverride: (index: number, override: CardOverride) => void
  saveProject: () => Promise<void>
  updateProject: (partial: Partial<Project>) => void
  deleteCard: (index: number) => void
  reorderCards: (fromIndex: number, toIndex: number) => void
  setModifiedCard: (index: number | null) => void
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  project: null,
  modifiedCardIndex: null,
  loading: false,

  async loadProject(id: string) {
    set({ loading: true })
    const project = await storage.getProject(id)
    set({ project: project ?? null, loading: false, modifiedCardIndex: null })
  },

  async newProject(name: string, templateId: string) {
    const project: Project = {
      id: storage.generateId(),
      name,
      rawText: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      targetCharsPerCard: 250,
      templateId,
      cards: [],
    }
    await storage.saveProject(project)
    set({ project, modifiedCardIndex: null })
    return project
  },

  setRawText(text: string) {
    const project = get().project
    if (!project) return
    set({ project: { ...project, rawText: text } })
  },

  split(targetChars?: number) {
    const project = get().project
    if (!project) return
    const chars = targetChars ?? project.targetCharsPerCard
    const cards = splitText(project.rawText, chars)
    set({ project: { ...project, cards, targetCharsPerCard: chars } })
  },

  updateCardText(index: number, text: string) {
    const project = get().project
    if (!project) return
    const cards = [...project.cards]
    if (cards[index]) cards[index] = { ...cards[index], text }
    set({ project: { ...project, cards } })
  },

  setCardOverride(index: number, override: CardOverride) {
    const project = get().project
    if (!project) return
    const cards = [...project.cards]
    if (cards[index]) {
      const existing = cards[index].overrideJson ? JSON.parse(cards[index].overrideJson!) : {}
      cards[index] = { ...cards[index], overrideJson: JSON.stringify({ ...existing, ...override }) }
    }
    set({ project: { ...project, cards } })
  },

  async saveProject() {
    const project = get().project
    if (!project) return
    await storage.saveProject(project)
  },

  updateProject(partial: Partial<Project>) {
    const project = get().project
    if (!project) return
    set({ project: { ...project, ...partial } })
  },

  deleteCard(index: number) {
    const project = get().project
    if (!project) return
    let cards = project.cards.filter((_, i) => i !== index)
    cards = cards.map((c, i) => ({ ...c, index: i }))
    set({ project: { ...project, cards } })
  },

  reorderCards(fromIndex: number, toIndex: number) {
    const project = get().project
    if (!project) return
    const cards = [...project.cards]
    const [moved] = cards.splice(fromIndex, 1)
    cards.splice(toIndex, 0, moved)
    cards.forEach((c, i) => { c.index = i })
    set({ project: { ...project, cards } })
  },

  setModifiedCard(index: number | null) {
    set({ modifiedCardIndex: index })
  },
}))
