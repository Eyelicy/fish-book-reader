import type { ReleaseHistoryItem } from '../types'

export interface ReleaseNoteBlock {
  type: 'heading' | 'bullet' | 'paragraph'
  text: string
  level?: number
}

export function normalizeReleaseTag(value: string): string {
  return value.trim().replace(/^v/i, '')
}

export function findReleaseForVersion<T extends { tagName: string }>(
  releases: T[],
  currentVersion: string,
): T | undefined {
  const target = normalizeReleaseTag(currentVersion)
  return releases.find((release) => normalizeReleaseTag(release.tagName) === target)
}

export function shouldShowWhatsNew(
  previousVersion: string | null | undefined,
  currentVersion: string,
): boolean {
  if (!previousVersion || !previousVersion.trim()) return false
  return normalizeReleaseTag(previousVersion) !== normalizeReleaseTag(currentVersion)
}

export function formatReleaseDate(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (num: number) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function buildFallbackRelease(currentVersion: string): ReleaseHistoryItem {
  const normalized = currentVersion.trim()
  const tagName = normalized.toLowerCase().startsWith('v') ? normalized : `v${normalized}`
  return {
    tagName,
    name: null,
    htmlUrl: `https://github.com/Eyelicy/fish-book-reader/releases/tag/${tagName}`,
    publishedAt: null,
    notes: '',
  }
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1$2')
    .replace(/(^|[^_])_([^_]+)_/g, '$1$2')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 把 GitHub Release 的 Markdown 正文拆成可安全渲染的文本块（不使用 v-html）。 */
export function parseReleaseNotes(markdown: string): ReleaseNoteBlock[] {
  const blocks: ReleaseNoteBlock[] = []
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  let paragraph: string[] = []
  const flush = () => {
    if (!paragraph.length) return
    const text = stripInlineMarkdown(paragraph.join(' '))
    if (text) blocks.push({ type: 'paragraph', text })
    paragraph = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flush()
      continue
    }
    if (/^<!--.*-->$/.test(line)) continue
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flush()
      continue
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    if (heading) {
      flush()
      const text = stripInlineMarkdown(heading[2] || '')
      if (text) {
        blocks.push({
          type: 'heading',
          text,
          level: Math.min(heading[1]?.length || 1, 3),
        })
      }
      continue
    }
    const bullet = line.match(/^(?:[-*+]|\d+[.)])\s+(.+)$/)
    if (bullet) {
      flush()
      const content = (bullet[1] || '').replace(/^\[[ xX]\]\s*/, '')
      const text = stripInlineMarkdown(content)
      if (text) blocks.push({ type: 'bullet', text })
      continue
    }
    paragraph.push(line)
  }
  flush()
  return blocks
}
