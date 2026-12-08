import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import MarkdownRenderer from './MarkdownRenderer'

const html = (content: string) => renderToStaticMarkup(createElement(MarkdownRenderer, { content }))

describe('MarkdownRenderer', () => {
  it('renders headings, lists and tables instead of showing the markup', () => {
    const out = html('# Title\n\n## WHAT\n\n- AC1: one\n- AC2: two\n\n| a | b |\n|---|---|\n| 1 | 2 |\n')
    expect(out).toContain('<h1')
    expect(out).toContain('<li>AC1: one</li>')
    expect(out).toContain('<table')
    expect(out).not.toContain('## WHAT')
  })
  it('shows frontmatter as a property list and not as text', () => {
    const out = html('---\nid: story-1\nstatus: building\n---\n\n# Body\n')
    expect(out).toContain('markdown-frontmatter')
    expect(out).toContain('story-1')
    expect(out).not.toContain('---')
  })
  it('does not pass raw HTML through', () => {
    const out = html('hello <script>alert(1)</script> <img src=x onerror=alert(1)>')
    expect(out).not.toContain('<script')
    expect(out).not.toContain('<img')
  })
})
