import { useEffect } from 'react'
import { useAppStore } from './store/useAppStore'
import { useTemplateStore } from './store/useTemplateStore'
import { HomePage } from './pages/HomePage'
import { EditorPage } from './pages/EditorPage'
import { TemplateEditorPage } from './pages/TemplateEditorPage'
import { ExportPage } from './pages/ExportPage'

export default function App() {
  const { view } = useAppStore()
  const { load, loaded } = useTemplateStore()

  useEffect(() => {
    if (!loaded) load()
  }, [])

  switch (view) {
    case 'editor':
      return <EditorPage />
    case 'template-editor':
      return <TemplateEditorPage />
    case 'export':
      return <ExportPage />
    default:
      return <HomePage />
  }
}
