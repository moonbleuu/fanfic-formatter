import { create } from 'zustand'

export type PageView = 'home' | 'editor' | 'template-editor' | 'export'

interface AppState {
  view: PageView
  currentProjectId: string | null
  editingTemplateId: string | null
  navigate: (view: PageView) => void
  openProject: (id: string) => void
  openTemplate: (id: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  view: 'home',
  currentProjectId: null,
  editingTemplateId: null,
  navigate: (view) => set({ view }),
  openProject: (id) => set({ currentProjectId: id, view: 'editor' }),
  openTemplate: (id) => set({ editingTemplateId: id, view: 'template-editor' }),
}))
