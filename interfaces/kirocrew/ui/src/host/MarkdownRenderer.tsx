import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

// react-markdown builds React elements and ignores raw HTML, so text written by an agent or fetched from the web cannot inject markup.
const parts: Components = {
  h1: p => <h1 className="mb-2 mt-4 text-[18px] font-semibold text-text first:mt-0" {...p} />,
  h2: p => <h2 className="mb-2 mt-4 border-b border-border pb-1 text-[15px] font-semibold text-text first:mt-0" {...p} />,
  h3: p => <h3 className="mb-1 mt-3 text-[13px] font-semibold text-text first:mt-0" {...p} />,
  h4: p => <h4 className="mb-1 mt-3 text-[13px] font-medium text-text first:mt-0" {...p} />,
  p: p => <p className="my-2 leading-relaxed first:mt-0 last:mb-0" {...p} />,
  ul: p => <ul className="my-2 list-disc space-y-0.5 pl-5" {...p} />,
  ol: p => <ol className="my-2 list-decimal space-y-0.5 pl-5" {...p} />,
  blockquote: p => <blockquote className="my-2 border-l-2 border-border-strong pl-3 text-muted" {...p} />,
  a: p => <a className="text-accent underline hover:opacity-80" target="_blank" rel="noreferrer noopener" {...p} />,
  hr: () => <hr className="my-3 border-border" />,
  pre: p => <pre className="my-2 overflow-x-auto rounded-md border border-border bg-bg p-3 font-mono text-[12px] leading-relaxed" {...p} />,
  code: ({ className, children, ...p }) => (
    <code className={className ? `font-mono ${className}` : 'rounded bg-bg-hover px-1 py-0.5 font-mono text-[12px]'} {...p}>{children}</code>
  ),
  table: p => <div className="my-2 overflow-x-auto"><table className="w-full border-collapse text-[12px]" {...p} /></div>,
  th: p => <th className="border border-border bg-bg-hover px-2 py-1 text-left font-medium" {...p} />,
  td: p => <td className="border border-border px-2 py-1 align-top" {...p} />,
}

/** A leading `---` frontmatter block, split from the body so it shows as a quiet key/value list. */
function splitFrontmatter(text: string): { meta: [string, string][]; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (!m) return { meta: [], body: text }
  const meta = m[1].split(/\r?\n/).filter(l => l.trim()).map((l): [string, string] => {
    const i = l.indexOf(':')
    return i < 0 ? ['', l.trim()] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]
  })
  return { meta, body: text.slice(m[0].length) }
}

/** Renders markdown: headings, lists, GitHub tables, code, links. Frontmatter is shown as a small property list. */
export default function MarkdownRenderer({ content }: { content: string }) {
  const { meta, body } = splitFrontmatter(content)
  return (
    <div className="break-words" data-testid="markdown">
      {meta.length > 0 && (
        <dl className="mb-3 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-0.5 rounded-md border border-border bg-bg px-3 py-2 text-[11px]" data-testid="markdown-frontmatter">
          {meta.map(([k, v], i) => (
            <div key={i} className="contents"><dt className="text-muted">{k}</dt><dd className="text-text">{v || '-'}</dd></div>
          ))}
        </dl>
      )}
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={parts}>{body}</ReactMarkdown>
    </div>
  )
}
