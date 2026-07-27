import { useMemo } from 'react'
import katex from 'katex'

function renderTeX(tex, displayMode) {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode })
  } catch (e) {
    return tex
  }
}

// Faz o parsing simples de um texto com $$...$$ (bloco) e $...$ (inline),
// igual ao autorender do KaTeX que o livro original já usa — e devolve
// pedaços de HTML prontos pra inserir com dangerouslySetInnerHTML.
function splitMath(text) {
  const parts = []
  let rest = text
  const blockRe = /\$\$([\s\S]+?)\$\$/
  const inlineRe = /\$([^$]+?)\$/

  while (rest.length > 0) {
    const blockMatch = rest.match(blockRe)
    const inlineMatch = rest.match(inlineRe)

    const blockIdx = blockMatch ? blockMatch.index : Infinity
    const inlineIdx = inlineMatch ? inlineMatch.index : Infinity

    if (blockIdx === Infinity && inlineIdx === Infinity) {
      parts.push({ type: 'text', value: rest })
      break
    }

    if (blockIdx <= inlineIdx) {
      if (blockIdx > 0) parts.push({ type: 'text', value: rest.slice(0, blockIdx) })
      parts.push({ type: 'block', value: blockMatch[1].trim() })
      rest = rest.slice(blockIdx + blockMatch[0].length)
    } else {
      if (inlineIdx > 0) parts.push({ type: 'text', value: rest.slice(0, inlineIdx) })
      parts.push({ type: 'inline', value: inlineMatch[1].trim() })
      rest = rest.slice(inlineIdx + inlineMatch[0].length)
    }
  }

  return parts
}

export function MathText({ text, className }) {
  const parts = useMemo(() => splitMath(text), [text])

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.type === 'text') return <span key={i}>{part.value}</span>
        const html = renderTeX(part.value, part.type === 'block')
        return part.type === 'block' ? (
          <span key={i} className="math-block" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <span key={i} className="math-inline" dangerouslySetInnerHTML={{ __html: html }} />
        )
      })}
    </span>
  )
}
