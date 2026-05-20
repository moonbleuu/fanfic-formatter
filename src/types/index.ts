export interface Project {
  id: string
  name: string
  rawText: string
  createdAt: number
  updatedAt: number
  targetCharsPerCard: number
  templateId: string | null
  cards: Card[]
}

export interface Card {
  id: string
  index: number
  text: string
  overrideJson: string | null
}

export interface CardOverride {
  backgroundColor?: string
  fontSize?: number
  textColor?: string
  lineHeight?: number
  paragraphSpacing?: number
  firstLineIndent?: number
  letterSpacing?: number
  paddingHorizontal?: number
  paddingVertical?: number
  fontFamily?: string
  bold?: boolean
  italic?: boolean
  textAlign?: TextAlignType
}

export type TextAlignType = 'left' | 'center' | 'right' | 'justify'

export interface Template {
  id: string
  name: string
  description: string
  canvasWidth: number
  canvasHeight: number
  fontFamily: string
  fontSize: number
  textColor: string
  bold: boolean
  italic: boolean
  lineHeight: number
  paragraphSpacing: number
  firstLineIndent: number
  letterSpacing: number
  textAlign: TextAlignType
  backgroundColor: string
  paddingHorizontal: number
  paddingVertical: number
  createdAt: number
  updatedAt: number
}

export interface ExportConfig {
  canvasWidth: number
  canvasHeight: number
  pixelRatio: number
  zipExport: boolean
  selectedCardIndices: number[]
}

export interface ColorEntry {
  id: string
  name: string
  nameCN: string
  hex: string
  family: string
  shade: number
}

export interface FontEntry {
  name: string
  family: string
  category: FontCategory
  commercial: boolean
  source: 'google' | 'system' | 'builtin'
}

export type FontCategory =
  | 'song'    // 宋体
  | 'hei'     // 黑体
  | 'kai'     // 楷体
  | 'yuan'    // 圆体
  | 'fang'    // 仿宋
  | 'display' // 艺术装饰
  | 'other'
