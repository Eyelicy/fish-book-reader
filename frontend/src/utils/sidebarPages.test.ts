import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SIDEBAR_PAGE_VISIBILITY,
  normalizeSidebarPageVisibility,
} from './sidebarPages'

describe('sidebar page visibility', () => {
  it('shows every page by default', () => {
    expect(normalizeSidebarPageVisibility(null)).toEqual(DEFAULT_SIDEBAR_PAGE_VISIBILITY)
  })

  it('keeps explicit disabled pages and repairs malformed values', () => {
    expect(normalizeSidebarPageVisibility({ stats: false, rss: 'no', support: false })).toMatchObject({
      dashboard: true,
      stats: false,
      rss: true,
      support: false,
    })
  })
})
