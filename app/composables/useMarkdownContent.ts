import MarkdownIt from 'markdown-it'
import katex from '@vscode/markdown-it-katex'

let markdownInstance: MarkdownIt | null = null

function getMarkdownParser(): MarkdownIt {
  if (!markdownInstance) {
    markdownInstance = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      breaks: true,
    })

    markdownInstance.use(katex, {
      throwOnError: false,
      errorColor: '#cc0000'
    })

    const defaultImageRender = markdownInstance.renderer.rules.image
    markdownInstance.renderer.rules.image = function(tokens, idx, options, env, renderer) {
      tokens[idx].attrSet('class', 'blog-image')
      return defaultImageRender
        ? defaultImageRender(tokens, idx, options, env, renderer)
        : renderer.renderToken(tokens, idx, options)
    }

    const defaultLinkRender = markdownInstance.renderer.rules.link_open
    markdownInstance.renderer.rules.link_open = function(tokens, idx, options, env, renderer) {
      tokens[idx].attrSet('target', '_blank')
      tokens[idx].attrSet('rel', 'noopener noreferrer')
      return defaultLinkRender
        ? defaultLinkRender(tokens, idx, options, env, renderer)
        : renderer.renderToken(tokens, idx, options)
    }
  }
  
  return markdownInstance
}

function preprocessContent(content: string): string {
  content = content.replace(/\[\[([\s\S]*?)\]\]/g, (_match, formula) => {
    return `\n$$${formula}$$\n`
  })

  content = content.replace(/\[([^\[\]\n]*?)\](?!\()/g, (match, formula) => {
    if (/[\\{}()^_|=<>+\-*/]/.test(formula) && !formula.includes('](')) {
      return `$${formula}$`
    }
    return match
  })

  return content
}

export function useMarkdownContent() {
  const renderMarkdown = (content: string): string => {
    const md = getMarkdownParser()
    const processedContent = preprocessContent(content)
    return md.render(processedContent)
  }

  return {
    renderMarkdown,
  }
}
