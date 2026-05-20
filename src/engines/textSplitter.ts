import type { Card } from '../types'

let cardIdCounter = 0

function nextId(): string {
  return `card-${Date.now()}-${++cardIdCounter}`
}

/**
 * Smart split text into cards, paragraph-aware.
 *
 * Priority breaks:
 *   1. Section separators (---, ***, === lines) — force break
 *   2. Paragraph boundaries — preferred
 *   3. Sentence boundaries — last resort
 */
export function splitText(
  rawText: string,
  targetCharsPerCard: number
): Card[] {
  // 1. Clean
  const text = rawText.trim().replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n')

  if (!text) return []

  // 2. Parse blocks
  const lines = text.split('\n')
  const blocks: { type: 'paragraph' | 'separator'; content: string }[] = []
  let currentParagraph: string[] = []

  function flushParagraph() {
    if (currentParagraph.length > 0) {
      blocks.push({ type: 'paragraph', content: currentParagraph.join('\n') })
      currentParagraph = []
    }
  }

  for (const line of lines) {
    if (/^[-*=_]{3,}$/.test(line.trim())) {
      flushParagraph()
      blocks.push({ type: 'separator', content: line.trim() })
    } else if (line.trim() === '') {
      flushParagraph()
    } else {
      currentParagraph.push(line)
    }
  }
  flushParagraph()

  if (blocks.length === 0) return []

  // 3. Group blocks into cards
  const cards: Card[] = []
  let currentCardText = ''
  let currentCharCount = 0

  function flushCard(isForce = false) {
    if (!currentCardText) return
    if (!isForce && currentCharCount < targetCharsPerCard * 0.5) return

    cards.push({
      id: nextId(),
      index: cards.length,
      text: currentCardText.trim(),
      overrideJson: null,
    })
    currentCardText = ''
    currentCharCount = 0
  }

  for (const block of blocks) {
    if (block.type === 'separator') {
      // Force break
      flushCard(true)
      continue
    }

    const blockChars = block.content.length

    if (currentCharCount + blockChars <= targetCharsPerCard) {
      // Fits in current card
      if (currentCardText) currentCardText += '\n\n'
      currentCardText += block.content
      currentCharCount += blockChars
    } else if (blockChars > targetCharsPerCard * 1.5) {
      // Block is too large — flush current, then split this block at sentences
      flushCard(true)
      splitLongBlock(block.content, targetCharsPerCard).forEach(c => {
        cards.push({
          id: nextId(),
          index: cards.length,
          text: c.trim(),
          overrideJson: null,
        })
      })
    } else {
      // Start new card with this block
      flushCard(true)
      currentCardText = block.content
      currentCharCount = blockChars
    }
  }

  // Flush remaining
  if (currentCardText) {
    cards.push({
      id: nextId(),
      index: cards.length,
      text: currentCardText.trim(),
      overrideJson: null,
    })
  }

  // If last card is too short, merge into previous
  if (cards.length > 1) {
    const last = cards[cards.length - 1]
    const prev = cards[cards.length - 2]
    if (last.text.length < targetCharsPerCard * 0.4) {
      prev.text += '\n\n' + last.text
      cards.pop()
    }
  }

  // Re-index
  cards.forEach((c, i) => { c.index = i })

  return cards
}

function splitLongBlock(text: string, targetChars: number): string[] {
  // Split at sentence boundaries: 。！？!?
  const parts: string[] = []
  const sentences = text.split(/(?<=[。！？!?])/)
  let current = ''

  for (const s of sentences) {
    if (!s.trim()) continue
    if (current.length + s.length <= targetChars) {
      current += s
    } else {
      if (current) parts.push(current)
      current = s
    }
  }
  if (current) parts.push(current)

  return parts.length > 0 ? parts : [text]
}
