import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'

export interface FishBookWindowBounds {
  width: number
  height: number
  x: number
  y: number
}

export interface FishBookReaderConfig {
  wordsPerPage: number
  textColor: string
  textBgColor: string
  bgOpacity: number
  bgColorOpacity: number
  resizable: boolean
  fontSize: number
  letterSpacing: number
  lineHeight: number
  progressVisible: boolean
  progressPosition: boolean
  scrollWheelPageLockOfMini: boolean
  windowBounds: FishBookWindowBounds
  rememberWindowSize: boolean
  fontFamilyOfMini: string
  autoPage: boolean
  autoPageInterval: number
  novelFormat: boolean
  key1: string
  key2: string
  key3: string
}

export const FISH_BOOK_READER_CONFIG_KEY = 'fish-book-reader-config-v3'

// 首次启动直接使用用户提供的 Fish-book 真实窗口尺寸，避免沿用早期源码里
// 800×40 的单行细条默认值而让用户误以为阅读窗没有出现。
const DEFAULT_WINDOW_BOUNDS: FishBookWindowBounds = { width: 835, height: 279, x: 0, y: 0 }

export const FISH_BOOK_READER_BOOK_DEFAULTS = {
  wordsPerPage: 40,
  textColor: '#ffffff',
  textBgColor: '#000000',
  bgOpacity: 0.7,
  bgColorOpacity: 0.4,
  resizable: true,
  fontSize: 16,
  letterSpacing: 0,
  lineHeight: 40,
  progressVisible: true,
  progressPosition: true,
  scrollWheelPageLockOfMini: false,
  windowBounds: DEFAULT_WINDOW_BOUNDS,
  rememberWindowSize: true,
  fontFamilyOfMini: '微软雅黑',
  autoPage: false,
  autoPageInterval: 5,
  novelFormat: false,
} as const

export const FISH_BOOK_READER_SHORTCUT_DEFAULTS = {
  key1: 'alt + z',
  key2: 'alt + c',
  key3: 'alt + v',
} as const

export const DEFAULT_FISH_BOOK_READER_CONFIG: FishBookReaderConfig = {
  ...FISH_BOOK_READER_BOOK_DEFAULTS,
  ...FISH_BOOK_READER_SHORTCUT_DEFAULTS,
  windowBounds: { ...DEFAULT_WINDOW_BOUNDS },
}

const BOOK_CONFIG_KEYS = Object.keys(FISH_BOOK_READER_BOOK_DEFAULTS) as Array<
  keyof typeof FISH_BOOK_READER_BOOK_DEFAULTS
>

function clamp(value: unknown, min: number, max: number, fallback: number) {
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, number))
}

function normalizeColor(value: unknown, fallback: string) {
  if (typeof value !== 'string') return fallback
  const color = value.trim()
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(color)) {
    return `#${color.slice(1).split('').map((part) => part + part).join('')}`.toLowerCase()
  }
  return fallback
}

function normalizeBoolean(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback
}

function normalizeShortcut(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function normalizeBounds(value: unknown): FishBookWindowBounds {
  const input = value && typeof value === 'object' ? value as Partial<FishBookWindowBounds> : {}
  return {
    width: Math.round(clamp(input.width, 32, 1920, DEFAULT_WINDOW_BOUNDS.width)),
    height: Math.round(clamp(input.height, 40, 1080, DEFAULT_WINDOW_BOUNDS.height)),
    x: Math.round(clamp(input.x, -10000, 10000, DEFAULT_WINDOW_BOUNDS.x)),
    y: Math.round(clamp(input.y, -10000, 10000, DEFAULT_WINDOW_BOUNDS.y)),
  }
}

export function normalizeFishBookReaderConfig(
  input: Partial<FishBookReaderConfig> & { backgroundOpacity?: number } | null | undefined,
): FishBookReaderConfig {
  const defaults = DEFAULT_FISH_BOOK_READER_CONFIG
  const legacyBackgroundOpacity = input?.backgroundOpacity
  return {
    wordsPerPage: Math.round(clamp(input?.wordsPerPage, 5, 500, defaults.wordsPerPage)),
    textColor: normalizeColor(input?.textColor, defaults.textColor),
    textBgColor: normalizeColor(input?.textBgColor, defaults.textBgColor),
    bgOpacity: Math.round(clamp(input?.bgOpacity, 0.1, 1, defaults.bgOpacity) * 100) / 100,
    bgColorOpacity: Math.round(
      clamp(
        input?.bgColorOpacity ?? legacyBackgroundOpacity,
        0,
        1,
        defaults.bgColorOpacity,
      ) * 100,
    ) / 100,
    resizable: normalizeBoolean(input?.resizable, defaults.resizable),
    fontSize: Math.round(clamp(input?.fontSize, 12, 30, defaults.fontSize)),
    letterSpacing: Math.round(clamp(input?.letterSpacing, 0, 20, defaults.letterSpacing) * 2) / 2,
    lineHeight: Math.round(clamp(input?.lineHeight, 16, 120, defaults.lineHeight)),
    progressVisible: normalizeBoolean(input?.progressVisible, defaults.progressVisible),
    progressPosition: normalizeBoolean(input?.progressPosition, defaults.progressPosition),
    scrollWheelPageLockOfMini: normalizeBoolean(
      input?.scrollWheelPageLockOfMini,
      defaults.scrollWheelPageLockOfMini,
    ),
    windowBounds: normalizeBounds(input?.windowBounds),
    rememberWindowSize: normalizeBoolean(input?.rememberWindowSize, defaults.rememberWindowSize),
    fontFamilyOfMini: typeof input?.fontFamilyOfMini === 'string' && input.fontFamilyOfMini.trim()
      ? input.fontFamilyOfMini.trim()
      : defaults.fontFamilyOfMini,
    autoPage: false,
    autoPageInterval: Math.round(clamp(input?.autoPageInterval, 0.5, 999, defaults.autoPageInterval) * 2) / 2,
    novelFormat: normalizeBoolean(input?.novelFormat, defaults.novelFormat),
    key1: normalizeShortcut(input?.key1, defaults.key1),
    key2: normalizeShortcut(input?.key2, defaults.key2),
    key3: normalizeShortcut(input?.key3, defaults.key3),
  }
}

export function resetFishBookReaderBookConfig(
  current: Partial<FishBookReaderConfig> = {},
): FishBookReaderConfig {
  const shortcuts = normalizeFishBookReaderConfig(current)
  return normalizeFishBookReaderConfig({
    ...DEFAULT_FISH_BOOK_READER_CONFIG,
    key1: shortcuts.key1,
    key2: shortcuts.key2,
    key3: shortcuts.key3,
  })
}

export function resetFishBookReaderShortcuts(
  current: Partial<FishBookReaderConfig> = {},
): FishBookReaderConfig {
  return normalizeFishBookReaderConfig({
    ...normalizeFishBookReaderConfig(current),
    ...FISH_BOOK_READER_SHORTCUT_DEFAULTS,
  })
}

export function loadFishBookReaderConfig(storage: Pick<Storage, 'getItem'> = localStorage) {
  try {
    const raw = storage.getItem(FISH_BOOK_READER_CONFIG_KEY)
    return normalizeFishBookReaderConfig(raw ? JSON.parse(raw) : null)
  } catch {
    return { ...DEFAULT_FISH_BOOK_READER_CONFIG, windowBounds: { ...DEFAULT_WINDOW_BOUNDS } }
  }
}

export function saveFishBookReaderConfig(
  value: FishBookReaderConfig,
  storage: Pick<Storage, 'setItem'> = localStorage,
) {
  const normalized = normalizeFishBookReaderConfig(value)
  try {
    storage.setItem(FISH_BOOK_READER_CONFIG_KEY, JSON.stringify(normalized))
  } catch {
    // Storage can be unavailable in private or read-only environments.
  }
  return normalized
}

export function getFishBookReaderSharePayload(config: FishBookReaderConfig) {
  const payload: Record<string, unknown> = {}
  for (const key of BOOK_CONFIG_KEYS) {
    payload[key] = config[key]
  }
  return payload
}

export function encodeFishBookReaderShareConfig(config: FishBookReaderConfig) {
  return compressToEncodedURIComponent(JSON.stringify(getFishBookReaderSharePayload(config)))
}

export function decodeFishBookReaderShareConfig(encoded: string) {
  try {
    const json = decompressFromEncodedURIComponent(encoded.trim())
    if (!json) return null
    const parsed = JSON.parse(json)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed as Partial<FishBookReaderConfig>
  } catch {
    return null
  }
}

function decodeHtmlEntities(value: string) {
  if (typeof DOMParser === 'undefined') {
    return value
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
  }
  const document = new DOMParser().parseFromString(value, 'text/html')
  return document.body.textContent || ''
}

export function readerHtmlToPlainText(html: string) {
  const withoutHiddenBlocks = html
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  const withBreaks = withoutHiddenBlocks
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|section|article|main|h[1-6]|li|blockquote|tr|pre)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
  return decodeHtmlEntities(withBreaks)
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
}

export function paginateFishBookText(text: string, wordsPerPage: number) {
  const normalized = text.replace(/\r\n?/g, '\n')
  if (!normalized.replace(/\s+/g, '').length) return []
  const limit = Math.round(clamp(wordsPerPage, 1, 10000, 40))
  const pages: string[] = []
  for (let start = 0; start < normalized.length; start += limit) {
    pages.push(normalized.slice(start, start + limit))
  }
  return pages
}

export function fishBookPageText(text: string, wordsPerPage: number, pageIndex: number) {
  const limit = Math.round(clamp(wordsPerPage, 1, 10000, 40))
  return text.replace(/\r\n?/g, '\n').slice(pageIndex * limit, pageIndex * limit + limit)
}
