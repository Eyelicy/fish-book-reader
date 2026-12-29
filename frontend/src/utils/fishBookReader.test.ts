import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FISH_BOOK_READER_CONFIG,
  decodeFishBookReaderShareConfig,
  encodeFishBookReaderShareConfig,
  normalizeFishBookReaderConfig,
  paginateFishBookText,
  readerHtmlToPlainText,
} from './fishBookReader'

describe('Fish-book reader helpers', () => {
  it('turns Reader chapter html into clean plain text', () => {
    const text = readerHtmlToPlainText(
      '<style>.ad{display:none}</style><p>第一段&nbsp;内容</p><p>第二段<br>换行</p><script>alert(1)</script>',
    )
    expect(text).toBe('第一段 内容\n第二段\n换行\n')
  })

  it('paginates by characters with Fish-book defaults', () => {
    expect(paginateFishBookText('一二三四五六七八九十', 4)).toEqual(['一二三四', '五六七八', '九十'])
    expect(paginateFishBookText('', 40)).toEqual([])
  })

  it('repairs malformed saved config and keeps Fish-book defaults', () => {
    const config = normalizeFishBookReaderConfig({
      wordsPerPage: 9999,
      fontSize: 2,
      bgColorOpacity: -1,
      textColor: 'not-a-color',
    })
    expect(config.wordsPerPage).toBe(500)
    expect(config.fontSize).toBe(12)
    expect(config.bgColorOpacity).toBe(0)
    expect(config.textColor).toBe(DEFAULT_FISH_BOOK_READER_CONFIG.textColor)
  })

  it('uses the official Fish-book reader defaults', () => {
    expect(DEFAULT_FISH_BOOK_READER_CONFIG).toMatchObject({
      wordsPerPage: 40,
      bgOpacity: 0.7,
      bgColorOpacity: 0.4,
      fontSize: 16,
      lineHeight: 40,
      progressVisible: true,
      progressPosition: true,
      fontFamilyOfMini: '微软雅黑',
      autoPageInterval: 5,
      key1: 'alt + z',
      key2: 'alt + c',
      key3: 'alt + v',
    })
  })

  it('shares and restores layouts with Fish-book URI compression', () => {
    const encoded = encodeFishBookReaderShareConfig({
      ...DEFAULT_FISH_BOOK_READER_CONFIG,
      wordsPerPage: 100,
      fontSize: 22,
      lineHeight: 56,
      key1: 'Control+Q',
    })
    const decoded = decodeFishBookReaderShareConfig(encoded)
    expect(decoded).toMatchObject({ wordsPerPage: 100, fontSize: 22, lineHeight: 56 })
    expect(decoded).not.toHaveProperty('key1')
  })
})
