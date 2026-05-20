import { openDB, type IDBPDatabase } from 'idb'
import type { Project, Template } from '../types'

const DB_NAME = 'fanfic-formatter'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

// --- Projects ---
export async function getAllProjects(): Promise<Project[]> {
  const db = await getDb()
  const projects = await db.getAll('projects')
  return projects.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getProject(id: string): Promise<Project | undefined> {
  const db = await getDb()
  return db.get('projects', id)
}

export async function saveProject(project: Project): Promise<void> {
  const db = await getDb()
  project.updatedAt = Date.now()
  await db.put('projects', project)
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('projects', id)
}

// --- Templates ---
export async function getAllTemplates(): Promise<Template[]> {
  const db = await getDb()
  const templates = await db.getAll('templates')
  return templates.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getTemplate(id: string): Promise<Template | undefined> {
  const db = await getDb()
  return db.get('templates', id)
}

export async function saveTemplate(template: Template): Promise<void> {
  const db = await getDb()
  template.updatedAt = Date.now()
  await db.put('templates', template)
}

export async function deleteTemplate(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('templates', id)
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
