<template>
  <aside class="app-sidebar" aria-label="主导航">
    <div class="sidebar-brand">
      <div class="brand-mark">
        <FishLogo />
      </div>
      <div class="brand-copy">
        <strong>Fish-book</strong>
        <span>Reader 融合版</span>
      </div>
    </div>

    <nav class="sidebar-nav" aria-label="功能导航">
      <span v-if="visiblePrimaryItems.length" class="nav-section-label">摸鱼工作台</span>
      <RouterLink
        v-for="item in visiblePrimaryItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
        :title="item.label"
        @click="handleNavigate(item.path)"
      >
        <span class="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path v-for="(path, index) in item.paths" :key="index" :d="path" />
          </svg>
        </span>
        <span class="nav-label">{{ item.label }}</span>
        <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
      </RouterLink>

      <span v-if="visibleReadingItems.length" class="nav-section-label secondary-label">阅读与记录</span>
      <RouterLink
        v-for="item in visibleReadingItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
        :title="item.label"
      >
        <span class="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path v-for="(path, index) in item.paths" :key="index" :d="path" />
          </svg>
        </span>
        <span class="nav-label">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar-footer">
      <RouterLink
        to="/settings"
        class="nav-item footer-action"
        :class="{ active: isActive('/settings') }"
        title="设置"
      >
        <span class="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.94 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.57 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.94a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.57h.01A1.7 1.7 0 0 0 10.04 3V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15.06 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.43 9v.01A1.7 1.7 0 0 0 21 10.04H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z" />
          </svg>
        </span>
        <span class="nav-label">设置</span>
        <kbd>Ctrl ,</kbd>
      </RouterLink>

      <RouterLink
        v-if="appStore.isSidebarPageVisible('support')"
        to="/support"
        class="nav-item footer-action"
        :class="{ active: isActive('/support') }"
        title="支持项目"
      >
        <span class="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
          </svg>
        </span>
        <span class="nav-label">打个赏</span>
      </RouterLink>

      <div class="sidebar-meta">
        <button class="theme-toggle" type="button" title="切换明暗主题" @click="toggleTheme">
          <svg v-if="appStore.theme === 'light'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <span>{{ appStore.theme === 'light' ? '夜间模式' : '日间模式' }}</span>
        </button>
        <span class="version">{{ appVersion }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '../stores/app'
import { useBookshelfStore } from '../stores/bookshelf'
import type { SidebarPageKey } from '../utils/sidebarPages'
import FishLogo from './FishLogo.vue'

interface NavItem {
  key: SidebarPageKey
  label: string
  path: string
  paths: string[]
  badge?: string
}

const route = useRoute()
const appStore = useAppStore()
const shelfStore = useBookshelfStore()
const appVersion = __APP_VERSION__

const primaryItems: NavItem[] = [
  {
    key: 'dashboard',
    label: '首页',
    path: '/dashboard',
    paths: ['M3 10.8 12 3l9 7.8', 'M5.5 9.5V21h13V9.5', 'M9.5 21v-6h5v6'],
  },
  {
    key: 'shelf',
    label: '书架',
    path: '/shelf',
    paths: ['M4.5 4.5A2.5 2.5 0 0 1 7 2h12', 'M4.5 4.5V20a2 2 0 0 0 2 2h12.5', 'M8 7h8M8 11h8M8 15h5'],
  },
  {
    key: 'explore',
    label: '发现',
    path: '/explore',
    paths: ['M12 3a9 9 0 1 0 9 9', 'm16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z'],
  },
  {
    key: 'tools',
    label: '摸鱼工具',
    path: '/tools',
    paths: ['M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-3-3 2.4-2.4Z'],
  },
]

const readingItems: NavItem[] = [
  {
    key: 'stats',
    label: '阅读统计',
    path: '/stats',
    paths: ['M4 20V10M10 20V4M16 20v-7M22 20H2'],
  },
  {
    key: 'rss',
    label: 'RSS 订阅',
    path: '/rss',
    paths: ['M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14M6 19h.01'],
  },
]

const visiblePrimaryItems = computed(() => (
  primaryItems.filter((item) => appStore.isSidebarPageVisible(item.key))
))
const visibleReadingItems = computed(() => (
  readingItems.filter((item) => appStore.isSidebarPageVisible(item.key))
))

function isActive(path: string) {
  if (path === '/shelf') {
    return route.path === '/shelf' || route.path === '/'
  }
  return route.path === path || route.path.startsWith(`${path}/`)
}

function handleNavigate(path: string) {
  if (path === '/shelf') shelfStore.clearSearch()
}

function toggleTheme() {
  appStore.toggleTheme()
}
</script>

<style scoped>
.app-sidebar {
  --sb-bg-from: #ffffff;
  --sb-bg-to: #eef3fb;
  --sb-glow: rgba(22, 119, 255, 0.12);
  --sb-border: #e1e8f2;
  --sb-text: #4e5c73;
  --sb-brand-text: #182033;
  --sb-brand-sub: #7a879c;
  --sb-section: #7a879c;
  --sb-item-text: #4e5c73;
  --sb-item-hover-text: #182033;
  --sb-item-hover-bg: rgba(22, 47, 86, 0.05);
  --sb-active-text: #1677ff;
  --sb-active-bg-from: rgba(22, 119, 255, 0.13);
  --sb-active-bg-to: rgba(22, 119, 255, 0.03);
  --sb-active-border: rgba(22, 119, 255, 0.2);
  --sb-active-bar: #1677ff;
  --sb-active-glow: rgba(22, 119, 255, 0.4);
  --sb-badge-text: #1677ff;
  --sb-badge-bg: rgba(22, 119, 255, 0.1);
  --sb-divider: rgba(21, 40, 72, 0.08);
  --sb-kbd-border: rgba(21, 40, 72, 0.12);
  --sb-kbd-text: #6b788e;
  --sb-kbd-bg: rgba(21, 40, 72, 0.03);
  --sb-toggle: #5f6e84;
  --sb-toggle-hover: #1677ff;
  --sb-version: #8a96a8;
  position: relative;
  z-index: 5;
  width: 224px;
  flex: 0 0 224px;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 18px 14px 14px;
  color: var(--sb-text);
  background:
    radial-gradient(circle at 24px 24px, var(--sb-glow), transparent 28%),
    linear-gradient(180deg, var(--sb-bg-from) 0%, var(--sb-bg-to) 100%);
  border-right: 1px solid var(--sb-border);
  box-sizing: border-box;
}

[data-theme='dark'] .app-sidebar {
  --sb-bg-from: #171b24;
  --sb-bg-to: #11141b;
  --sb-glow: rgba(0, 138, 255, 0.16);
  --sb-border: rgba(255, 255, 255, 0.055);
  --sb-text: #a9b2c3;
  --sb-brand-text: #f5f8ff;
  --sb-brand-sub: #68758b;
  --sb-section: #5f6a7d;
  --sb-item-text: #929db0;
  --sb-item-hover-text: #eaf2ff;
  --sb-item-hover-bg: rgba(255, 255, 255, 0.045);
  --sb-active-text: #5cb5ff;
  --sb-active-bg-from: rgba(0, 138, 255, 0.18);
  --sb-active-bg-to: rgba(0, 138, 255, 0.055);
  --sb-active-border: rgba(40, 155, 255, 0.18);
  --sb-active-bar: #008aff;
  --sb-active-glow: rgba(0, 138, 255, 0.75);
  --sb-badge-text: #9dccff;
  --sb-badge-bg: rgba(0, 138, 255, 0.13);
  --sb-divider: rgba(255, 255, 255, 0.065);
  --sb-kbd-border: rgba(255, 255, 255, 0.1);
  --sb-kbd-text: #5f6b7e;
  --sb-kbd-bg: rgba(255, 255, 255, 0.025);
  --sb-toggle: #6f7b8f;
  --sb-toggle-hover: #cfe6ff;
  --sb-version: #4f5a6c;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 2px 6px 22px;
}

.brand-mark {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
}

.brand-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-copy strong {
  color: var(--sb-brand-text);
  font-size: 18px;
  font-weight: 690;
  letter-spacing: -0.02em;
}

.brand-copy span {
  margin-top: 5px;
  color: var(--sb-brand-sub);
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sidebar-nav {
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.nav-section-label {
  padding: 4px 12px 7px;
  color: var(--sb-section);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.secondary-label {
  margin-top: 19px;
}

.nav-item {
  position: relative;
  width: 100%;
  min-height: 42px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 11px;
  color: var(--sb-item-text);
  background: transparent;
  text-align: left;
  text-decoration: none;
  box-sizing: border-box;
  transition: color 160ms ease, background 160ms ease, border-color 160ms ease, transform 160ms ease;
}

.nav-item:hover {
  color: var(--sb-item-hover-text);
  background: var(--sb-item-hover-bg);
}

.nav-item:active {
  transform: translateY(1px);
}

.nav-item.active {
  color: var(--sb-active-text);
  background: linear-gradient(90deg, var(--sb-active-bg-from), var(--sb-active-bg-to));
  border-color: var(--sb-active-border);
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: -15px;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 4px 4px 0;
  background: var(--sb-active-bar);
  box-shadow: 0 0 14px var(--sb-active-glow);
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  display: grid;
  place-items: center;
}

.nav-icon svg {
  width: 19px;
  height: 19px;
}

.nav-label {
  min-width: 0;
  flex: 1;
  font-size: 13.5px;
  font-weight: 560;
  white-space: nowrap;
}

.nav-badge {
  padding: 1px 7px;
  border-radius: 999px;
  color: var(--sb-badge-text);
  background: var(--sb-badge-bg);
  font-size: 10px;
}

.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 12px;
  border-top: 1px solid var(--sb-divider);
}

.footer-action kbd {
  padding: 2px 5px;
  border: 1px solid var(--sb-kbd-border);
  border-radius: 5px;
  color: var(--sb-kbd-text);
  background: var(--sb-kbd-bg);
  font: 9px/1.4 var(--font-body);
}

.sidebar-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 13px 8px 0;
}

.theme-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 0;
  color: var(--sb-toggle);
  font-size: 11px;
  transition: color 160ms ease;
}

.theme-toggle:hover {
  color: var(--sb-toggle-hover);
}

.theme-toggle svg {
  width: 14px;
  height: 14px;
}

.version {
  color: var(--sb-version);
  font-size: 10px;
}

@media (max-width: 1100px) {
  .app-sidebar {
    width: 194px;
    flex-basis: 194px;
  }
}

@media (max-width: 959px) {
  .app-sidebar {
    display: none;
  }
}
</style>
