<template>
  <header class="app-topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <button class="logo" type="button" title="返回首页" @click="goHome">
          <span class="logo-mark"><FishLogo /></span>
          <span class="logo-text">Fish-book</span>
        </button>

        <form
          v-if="showGlobalSearch"
          class="search-box"
          :class="{ focused: searchFocused }"
          role="search"
          @submit.prevent="handleSearch"
        >
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            v-model="searchValue"
            type="text"
            placeholder="输入书名或作者关键字（宁少字，不要错字）"
            aria-label="搜索书名或作者"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
          />
          <button
            v-if="searchValue"
            class="search-clear"
            type="button"
            title="清空"
            aria-label="清空搜索"
            @click="clearSearch"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <button
            class="search-submit"
            type="submit"
            title="在线搜书"
            :disabled="!canSearch"
          >
            <span>搜书</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </form>
      </div>

      <div class="topbar-right">
        <button
          v-if="!appStore.isWebMode"
          class="topbar-btn"
          type="button"
          title="书源管理"
          aria-label="书源管理"
          @click="openSourceManager"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 19.5V5a2 2 0 0 1 2-2h3v18H6a2 2 0 0 1-2-1.5Z" />
            <path d="M9 5h4v16H9" />
            <path d="m15 4 3-.8 3.8 15.4-3.8.9Z" />
          </svg>
          <span class="topbar-btn-label">书源管理</span>
        </button>
        <button
          class="topbar-btn topbar-btn--sidebar-hidden"
          type="button"
          title="切换主题"
          aria-label="切换主题"
          @click="toggleTheme"
        >
          <svg v-if="appStore.theme === 'light'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>
        <button
          class="topbar-btn topbar-btn--sidebar-hidden"
          type="button"
          title="设置"
          aria-label="设置"
          @click="openSettings"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.94 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.57 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.94a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.57h.01A1.7 1.7 0 0 0 10.04 3V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15.06 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.43 9v.01A1.7 1.7 0 0 0 21 10.04H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { useBookshelfStore } from '../stores/bookshelf'
import { useExploreStore } from '../stores/explore'
import FishLogo from './FishLogo.vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const shelfStore = useBookshelfStore()
const exploreStore = useExploreStore()

const searchFocused = ref(false)
const searchValue = ref('')

const showGlobalSearch = computed(() => {
  if (appStore.isWebMode) return false
  return !route.path.startsWith('/rss') && route.path !== '/stats' && route.path !== '/support'
})
const canSearch = computed(() => searchValue.value.trim().length > 0)

function goHome() {
  shelfStore.clearSearch()
  void router.push('/dashboard')
}

function handleSearch() {
  const value = searchValue.value.trim()
  if (!value) return

  shelfStore.startSearch(value, {
    scope: 'all',
    sourceUrl: route.path === '/explore' ? exploreStore.activeSourceUrl : '',
  })

  if (route.path !== '/shelf') {
    void router.push('/shelf')
  }
}

function clearSearch() {
  searchValue.value = ''
  shelfStore.clearSearch()
}

function toggleTheme() {
  appStore.toggleTheme()
}

function openSettings() {
  appStore.showSettingsDrawer = true
}

function openSourceManager() {
  appStore.showSourceManager = true
}
</script>

<style scoped>
.app-topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  min-height: calc(var(--header-height) + var(--safe-area-top) + 12px);
  padding-top: var(--safe-area-top);
  background: color-mix(in srgb, var(--color-bg-elevated) 92%, transparent);
  border-bottom: 1px solid var(--color-divider);
  backdrop-filter: blur(18px) saturate(130%);
  -webkit-backdrop-filter: blur(18px) saturate(130%);
  box-sizing: border-box;
}

.topbar-inner {
  width: 100%;
  min-height: calc(var(--header-height) + 12px);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: 0 clamp(18px, 3vw, 42px);
  box-sizing: border-box;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex: 1 1 auto;
  min-width: 0;
}

.logo {
  display: none;
  align-items: center;
  gap: 8px;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
}

.logo-mark {
  width: 30px;
  height: 30px;
}

.logo-text {
  color: var(--color-text);
  font-size: 18px;
  font-weight: 720;
  letter-spacing: -0.02em;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 43px;
  width: min(720px, 68vw);
  max-width: 720px;
  flex: 1 1 720px;
  min-width: 220px;
  padding: 0 5px 0 16px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-bg) 88%, var(--color-bg-elevated));
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: border-color var(--duration-fast), box-shadow var(--duration-fast), background var(--duration-fast);
}

.search-box.focused {
  border-color: color-mix(in srgb, var(--color-primary) 70%, var(--color-border));
  background: var(--color-bg-elevated);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 12%, transparent), 0 8px 26px rgba(0, 86, 190, 0.08);
}

.search-icon {
  width: 18px;
  height: 18px;
  color: var(--color-text-tertiary);
  flex-shrink: 0;
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  color: var(--color-text);
  background: none;
  font-size: 13.5px;
}

.search-box input::placeholder {
  color: color-mix(in srgb, var(--color-text-tertiary) 86%, transparent);
}

.search-clear {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  flex: 0 0 24px;
  padding: 0;
  border-radius: 999px;
  color: var(--color-text-tertiary);
}

.search-clear:hover {
  color: var(--color-text);
  background: var(--color-bg-hover);
}

.search-clear svg {
  width: 14px;
  height: 14px;
}

.search-submit {
  height: 33px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  padding: 0 10px 0 15px;
  border-radius: 999px;
  color: #fff;
  background: linear-gradient(135deg, #1c9cff, #006eff);
  box-shadow: 0 5px 14px rgba(0, 111, 255, 0.24);
  font-size: 12.5px;
  font-weight: 650;
  transition: filter var(--duration-fast), transform var(--duration-fast), opacity var(--duration-fast);
}

.search-submit:hover:not(:disabled) {
  filter: brightness(1.08);
}

.search-submit:active:not(:disabled) {
  transform: scale(0.97);
}

.search-submit:disabled {
  opacity: 0.38;
  box-shadow: none;
}

.search-submit svg {
  width: 14px;
  height: 14px;
}

.topbar-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  flex: 0 0 auto;
  margin-left: auto;
}

.topbar-btn {
  min-width: 38px;
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 11px;
  color: var(--color-text-secondary);
  transition: color var(--duration-fast), background var(--duration-fast), transform var(--duration-fast);
}

.topbar-btn:hover {
  color: var(--color-text);
  background: var(--color-bg-hover);
}

.topbar-btn:active {
  transform: scale(0.97);
}

.topbar-btn svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
}

.topbar-btn-label {
  font-size: 12px;
  font-weight: 560;
}

@media (max-width: 959px) {
  .logo {
    display: flex;
  }
}

@media (max-width: 720px) {
  .topbar-btn-label {
    display: none;
  }

  .topbar-inner {
    padding: 0 12px;
    gap: 8px;
  }

  .search-submit span {
    display: none;
  }

  .search-submit {
    width: 33px;
    padding: 0;
    justify-content: center;
  }

  .search-box {
    min-width: 0;
    height: 40px;
  }
}

@media (max-width: 520px) {
  .logo-text {
    display: none;
  }

  .search-box input::placeholder {
    color: transparent;
  }
}
</style>

<style>
@media (min-width: 960px) {
  .app-shell.has-sidebar .app-topbar .topbar-btn--sidebar-hidden {
    display: none;
  }
}
</style>
