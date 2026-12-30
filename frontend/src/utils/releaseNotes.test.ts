import { describe, expect, it } from 'vitest'
import {
  buildFallbackRelease,
  findReleaseForVersion,
  formatReleaseDate,
  normalizeReleaseTag,
  parseReleaseNotes,
  shouldShowWhatsNew,
} from './releaseNotes'

describe('releaseNotes', () => {
  it('normalizes tags when matching the running version', () => {
    const releases = [
      { tagName: 'v1.0.3', name: 'v1.0.3' },
      { tagName: 'v1.0.2', name: 'v1.0.2' },
    ]
    expect(normalizeReleaseTag(' V1.0.3 ')).toBe('1.0.3')
    expect(findReleaseForVersion(releases, '1.0.3')?.tagName).toBe('v1.0.3')
    expect(findReleaseForVersion(releases, 'v9.9.9')).toBeUndefined()
  })

  it('shows what is new only after a version change', () => {
    expect(shouldShowWhatsNew('v1.0.2', 'v1.0.3')).toBe(true)
    expect(shouldShowWhatsNew('1.0.3', 'v1.0.3')).toBe(false)
    expect(shouldShowWhatsNew(null, 'v1.0.3')).toBe(false)
    expect(shouldShowWhatsNew('', 'v1.0.3')).toBe(false)
  })

  it('parses markdown headings, bullets and inline syntax into safe blocks', () => {
    const blocks = parseReleaseNotes([
      '## 新增',
      '- 支持 **动态更新日志** 与 `Release` 说明',
      '- [x] 阅读窗拖动修复',
      '',
      '更多内容见 [发行页](https://example.test/release)。',
    ].join('\n'))
    expect(blocks).toEqual([
      { type: 'heading', text: '新增', level: 2 },
      { type: 'bullet', text: '支持 动态更新日志 与 Release 说明' },
      { type: 'bullet', text: '阅读窗拖动修复' },
      { type: 'paragraph', text: '更多内容见 发行页。' },
    ])
  })

  it('formats release dates and builds a fallback release', () => {
    expect(formatReleaseDate('2026-12-29T05:40:01Z')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(formatReleaseDate('not-a-date')).toBe('')
    const fallback = buildFallbackRelease('1.0.3')
    expect(fallback.tagName).toBe('v1.0.3')
    expect(fallback.htmlUrl).toContain('/releases/tag/v1.0.3')
  })
})
