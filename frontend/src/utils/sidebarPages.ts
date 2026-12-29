export type SidebarPageKey =
  | 'dashboard'
  | 'shelf'
  | 'explore'
  | 'tools'
  | 'stats'
  | 'rss'
  | 'support'

export type SidebarPageVisibility = Record<SidebarPageKey, boolean>

export interface SidebarPageOption {
  key: SidebarPageKey
  label: string
  description: string
  section: 'primary' | 'reading' | 'footer'
}

export const SIDEBAR_PAGE_OPTIONS: SidebarPageOption[] = [
  { key: 'dashboard', label: '首页', description: 'Fish-book 工作台与继续阅读', section: 'primary' },
  { key: 'shelf', label: '本地书架', description: '本地书籍、搜索结果与阅读记录', section: 'primary' },
  { key: 'explore', label: '在线书源', description: 'Reader 书源发现与在线阅读', section: 'primary' },
  { key: 'tools', label: '摸鱼工具', description: '迷你模式、老板键、窗口伪装', section: 'primary' },
  { key: 'stats', label: '阅读统计', description: '阅读时长、字数与趋势', section: 'reading' },
  { key: 'rss', label: 'RSS 订阅', description: '订阅源与文章阅读', section: 'reading' },
  { key: 'support', label: '打个赏', description: '上游项目致谢与支持入口', section: 'footer' },
]

export const SIDEBAR_PAGE_VISIBILITY_KEY = 'fish-book-sidebar-page-visibility'

export const DEFAULT_SIDEBAR_PAGE_VISIBILITY: SidebarPageVisibility = {
  dashboard: true,
  shelf: true,
  explore: true,
  tools: true,
  stats: true,
  rss: true,
  support: true,
}

export function normalizeSidebarPageVisibility(input: unknown): SidebarPageVisibility {
  const value = input && typeof input === 'object' ? input as Partial<SidebarPageVisibility> : {}
  return Object.fromEntries(
    SIDEBAR_PAGE_OPTIONS.map(({ key }) => [key, typeof value[key] === 'boolean' ? value[key] : true]),
  ) as SidebarPageVisibility
}

export function loadSidebarPageVisibility(storage: Pick<Storage, 'getItem'> = localStorage) {
  try {
    const raw = storage.getItem(SIDEBAR_PAGE_VISIBILITY_KEY)
    return normalizeSidebarPageVisibility(raw ? JSON.parse(raw) : null)
  } catch {
    return { ...DEFAULT_SIDEBAR_PAGE_VISIBILITY }
  }
}

export function saveSidebarPageVisibility(
  value: SidebarPageVisibility,
  storage: Pick<Storage, 'setItem'> = localStorage,
) {
  const normalized = normalizeSidebarPageVisibility(value)
  try {
    storage.setItem(SIDEBAR_PAGE_VISIBILITY_KEY, JSON.stringify(normalized))
  } catch {
    // Storage can be unavailable in private or read-only environments.
  }
  return normalized
}
