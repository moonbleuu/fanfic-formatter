import { type ForwardedRef, forwardRef } from 'react'
import type { Template, CardOverride } from '../types'
import { colorLibrary } from '../data/colorLibrary'

interface CardPreviewProps {
  text: string
  template: Template
  override?: CardOverride | null
  width?: number
  height?: number
  // Used for image capture; no visual effect
}

/**
 * Renders a single card with all template + override styles applied.
 * This component is wrapped in a div that can be captured by html-to-image.
 */
export const CardPreview = forwardRef(function CardPreview(
  { text, template, override }: CardPreviewProps,
  ref: ForwardedRef<HTMLDivElement>
) {
  // Resolve color from color library, fallback to raw hex
  function resolveColor(colorId: string | undefined | null, fallback: string): string {
    if (!colorId) return fallback
    const entry = colorLibrary.get(colorId)
    return entry ? entry.hex : colorId
  }

  const bgColor = resolveColor(override?.backgroundColor ?? template.backgroundColor, '#FFFFFF')
  const textColor = resolveColor(override?.textColor ?? template.textColor, '#333333')
  const fontFamily = override?.fontFamily ?? template.fontFamily
  const fontSize = override?.fontSize ?? template.fontSize
  const bold = override?.bold ?? template.bold
  const italic = override?.italic ?? template.italic
  const lineHeight = override?.lineHeight ?? template.lineHeight
  const paragraphSpacing = override?.paragraphSpacing ?? template.paragraphSpacing
  const firstLineIndent = override?.firstLineIndent ?? template.firstLineIndent
  const letterSpacing = override?.letterSpacing ?? template.letterSpacing
  const textAlign = override?.textAlign ?? template.textAlign
  const paddingH = override?.paddingHorizontal ?? template.paddingHorizontal
  const paddingV = override?.paddingVertical ?? template.paddingVertical

  const fontWeight = bold ? 700 : 400
  const fontStyle = italic ? 'italic' : 'normal'

  // Apply first-line indent and paragraph spacing via inline styles on each paragraph
  const paragraphs = text.split('\n\n').filter(Boolean)

  return (
    <div
      ref={ref}
      style={{
        width: template.canvasWidth,
        height: template.canvasHeight,
        backgroundColor: bgColor,
        padding: `${paddingV}px ${paddingH}px`,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: `${fontSize}px`,
          color: textColor,
          fontWeight,
          fontStyle,
          lineHeight,
          letterSpacing: `${letterSpacing}px`,
          textAlign,
          width: '100%',
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap',
        }}
      >
        {paragraphs.map((p, i) => (
          <p
            key={i}
            style={{
              margin: 0,
              marginBottom: i < paragraphs.length - 1 ? `${paragraphSpacing}px` : 0,
              textIndent: textAlign === 'left' ? `${firstLineIndent}px` : '0',
            }}
          >
            {p}
          </p>
        ))}
      </div>
    </div>
  )
})
