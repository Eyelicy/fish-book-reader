<template>
  <div
    class="fish-reader-page"
    :style="{ opacity: String(config.bgOpacity) }"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
  >
    <div
      class="fish-read-board"
      :style="{ backgroundColor: paperColor }"
    >
      <div
        v-if="chapterStatusText"
        class="chapter-status"
        :class="{ visible: hovering }"
        :title="currentChapterTitle"
      >
        {{ chapterStatusText }}
      </div>

      <div
        v-if="config.progressVisible && !config.progressPosition"
        class="progress-left"
        :style="{ color: config.textColor, opacity: 0.7 }"
        @mousedown.stop.prevent="handleDragHandleMouseDown"
      >
        {{ progress }}%
      </div>

      <div
        class="content"
        :style="contentStyle"
        @mousedown="handleContentMouseDown"
      >
        <div :style="textStyle">
          <div v-if="dragTipVisible" class="drag-box" :class="{ 'drag-arrow-click': dragArrowClick }">
            <span class="drag-arrow">↗</span>
            点我移动
          </div>
          {{ displayedText }}
        </div>
      </div>

      <div
        v-if="config.progressVisible && config.progressPosition"
        class="progress"
        :style="{ color: config.textColor, opacity: 0.7 }"
        @mousedown.stop.prevent="handleDragHandleMouseDown"
      >
        {{ progress }}%
      </div>

      <button
        type="button"
        class="close"
        title="隐藏阅读窗口"
        :style="{ color: config.textColor, opacity: 0.7 }"
        @click="hideReaderWindow"
      >
        <svg class="close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { invokeRaw } from '../api/invoke'
import { isTauriRuntime } from '../api/transport'
import { useReaderStore } from '../stores/reader'
import {
  FISH_BOOK_READER_CONFIG_KEY,
  fishBookPageText,
  loadFishBookReaderConfig,
  paginateFishBookText,
  readerHtmlToPlainText,
  saveFishBookReaderConfig,
  type FishBookReaderConfig,
} from '../utils/fishBookReader'
import { resolveReaderReturnPath } from '../utils/readerReturn'
import type { Book } from '../types'

type Landing = 'first' | 'last' | null

const route = useRoute()
const router = useRouter()
const readerStore = useReaderStore()

const config = reactive<FishBookReaderConfig>(loadFishBookReaderConfig())
const currentPage = ref(0)
const errorMessage = ref('')
const turning = ref(false)
const pendingLanding = ref<Landing>(null)
const dragTipVisible = ref(false)
const dragArrowClick = ref(false)
const hovering = ref(false)

let renderedChapterKey = ''
let dragArrowTimer: ReturnType<typeof setTimeout> | null = null
let wheelTimer: ReturnType<typeof setTimeout> | null = null
let boundsTimer: ReturnType<typeof setTimeout> | null = null
let boundsReady = false
const unlisteners: UnlistenFn[] = []
let unlistenMoved: UnlistenFn | null = null
let unlistenResized: UnlistenFn | null = null

const currentWindow = isTauriRuntime() ? getCurrentWindow() : null
const isSeparateWindow = route.name === 'fish-reader'
const fullText = computed(() => readerHtmlToPlainText(readerStore.displayContent || ''))
const pages = computed(() => paginateFishBookText(fullText.value, config.wordsPerPage))
const chapterKey = computed(() => `${readerStore.book?.bookUrl || ''}|${readerStore.currentIndex}`)
const currentText = computed(() => {
  if (errorMessage.value) return ''
  if (pages.value.length) return pages.value[currentPage.value] || ''
  return fishBookPageText(fullText.value, config.wordsPerPage, currentPage.value)
})
const statusText = computed(() => {
  if (readerStore.bookLoadError) return `加载失败：${readerStore.bookLoadError}`
  if (!readerStore.book) return '正在连接书籍…'
  if (readerStore.loading || readerStore.chaptersLoading) return '正在加载正文…'
  if (!currentText.value && !errorMessage.value) return '本章暂无正文'
  return ''
})
const displayedText = computed(() => errorMessage.value || statusText.value || currentText.value)
const paperColor = computed(() => rgbaFromHex(config.textBgColor, config.bgColorOpacity))
const contentStyle = computed(() => ({
  fontSize: `${config.fontSize}px`,
  letterSpacing: `${config.letterSpacing}px`,
  lineHeight: `${config.lineHeight}px`,
}))
const textStyle = computed(() => ({
  color: config.textColor,
  fontFamily: `${config.fontFamilyOfMini},微软雅黑,楷体,宋体`,
  whiteSpace: config.novelFormat ? 'pre-wrap' : 'normal',
}))
const progress = computed(() => {
  if (!readerStore.chapters.length) return 0
  const value = ((readerStore.currentIndex + readerStore.chapterScrollProgress)
    / readerStore.chapters.length) * 100
  return Number(Math.max(0, Math.min(100, value)).toFixed(2))
})

const currentChapterTitle = computed(() => {
  const chapter = readerStore.chapters[readerStore.currentIndex]
  return chapter?.title || ''
})

/** 鼠标悬停时才显示，默认保持极简；格式与 Fish-book 一致：第 X 章 · 43%。 */
const chapterStatusText = computed(() => {
  const total = readerStore.chapters.length
  const index = readerStore.currentIndex
  if (!total || index < 0 || index >= total) return ''
  return `第 ${index + 1} 章 · ${progress.value}%`
})

function rgbaFromHex(hex: string, alpha: number) {
  const value = Number.parseInt(hex.replace(/^#/, ''), 16)
  return `rgba(${Math.floor(value / 65536) % 256}, ${Math.floor(value / 256) % 256}, ${value % 256}, ${alpha})`
}

function normalizeBrowserShortcut(value: string) {
  return value.toLowerCase().replace(/\s+/g, '')
}

function matchesBrowserShortcut(event: KeyboardEvent, shortcut: string) {
  const parts = normalizeBrowserShortcut(shortcut).split('+').filter(Boolean)
  const key = parts.pop()
  if (!key) return false
  const modifiers = new Set(parts)
  return event.ctrlKey === modifiers.has('ctrl')
    && event.altKey === modifiers.has('alt')
    && event.shiftKey === modifiers.has('shift')
    && event.metaKey === (modifiers.has('meta') || modifiers.has('super'))
    && event.key.toLowerCase() === key
}

function pageForSavedProgress(pageCount: number) {
  const value = Math.max(0, Math.min(1, readerStore.chapterScrollProgress))
  if (value <= 0) return 0
  return Math.max(0, Math.min(pageCount - 1, Math.ceil(value * pageCount) - 1))
}

function updateProgress() {
  const count = pages.value.length
  if (!count) return
  readerStore.setChapterScrollProgress((currentPage.value + 1) / count)
}

watch(
  [pages, chapterKey],
  ([nextPages, nextKey], [previousPages, previousKey]) => {
    if (!nextPages.length) {
      currentPage.value = 0
      return
    }
    const lastPage = nextPages.length - 1
    if (nextKey !== renderedChapterKey) {
      renderedChapterKey = nextKey
      errorMessage.value = ''
      if (pendingLanding.value === 'last') {
        currentPage.value = lastPage
      } else if (pendingLanding.value === 'first') {
        currentPage.value = 0
      } else {
        currentPage.value = pageForSavedProgress(nextPages.length)
      }
      pendingLanding.value = null
      updateProgress()
      return
    }
    // Fish-book 的每页字数改变时保留当前页码，再从新的字符偏移读取。
    if (previousKey === nextKey && previousPages?.length) {
      currentPage.value = Math.min(currentPage.value, lastPage)
    }
  },
  { immediate: true },
)

watch(
  () => config.scrollWheelPageLockOfMini,
  (enabled) => {
    if (!enabled) {
      dragTipVisible.value = false
      dragArrowClick.value = false
    }
  },
)

watch(
  () => [config.bgOpacity, config.resizable, config.scrollWheelPageLockOfMini] as const,
  () => {
    persistConfig()
  },
)

watch(config, () => {
  persistConfig()
}, { deep: true })

function persistConfig() {
  saveFishBookReaderConfig(JSON.parse(JSON.stringify(config)) as FishBookReaderConfig)
}

function clearBoundaryMessage() {
  if (errorMessage.value) errorMessage.value = ''
}

async function turnPage(forward: boolean) {
  if (turning.value || readerStore.loading) return
  clearBoundaryMessage()
  const pageCount = pages.value.length
  if (!pageCount) return

  if (forward) {
    if (currentPage.value < pageCount - 1) {
      currentPage.value += 1
      updateProgress()
      return
    }
    if (!readerStore.hasNext) {
      errorMessage.value = '这本书你已经读完了，针不戳 ~'
      return
    }
    turning.value = true
    const previousIndex = readerStore.currentIndex
    const previousBook = readerStore.book?.bookUrl
    pendingLanding.value = 'first'
    try {
      await readerStore.nextChapter()
      await nextTick()
      if (readerStore.currentIndex === previousIndex && readerStore.book?.bookUrl === previousBook) {
        pendingLanding.value = null
      }
    } finally {
      turning.value = false
    }
    return
  }

  if (currentPage.value > 0) {
    currentPage.value -= 1
    updateProgress()
    return
  }
  if (!readerStore.hasPrev) return
  turning.value = true
  const previousIndex = readerStore.currentIndex
  const previousBook = readerStore.book?.bookUrl
  pendingLanding.value = 'last'
  try {
    await readerStore.prevChapter()
    await nextTick()
    if (readerStore.currentIndex === previousIndex && readerStore.book?.bookUrl === previousBook) {
      pendingLanding.value = null
    }
  } finally {
    turning.value = false
  }
}

function startNativeWindowDrag() {
  if (!currentWindow) return
  void currentWindow.startDragging().catch(() => undefined)
}

function handleContentMouseDown(event: MouseEvent) {
  if (event.button !== 0) return
  if (config.scrollWheelPageLockOfMini) return
  dragTipVisible.value = true
  dragArrowClick.value = true
  if (dragArrowTimer) clearTimeout(dragArrowTimer)
  dragArrowTimer = setTimeout(() => {
    dragArrowClick.value = false
  }, 500)
  void nextTick().then(startNativeWindowDrag)
}

function handleDragHandleMouseDown(event: MouseEvent) {
  if (event.button !== 0) return
  dragTipVisible.value = false
  dragArrowClick.value = false
  startNativeWindowDrag()
}

function handleWheel(event: WheelEvent) {
  if (!config.scrollWheelPageLockOfMini) return
  dragTipVisible.value = false
  dragArrowClick.value = false
  if (wheelTimer) clearTimeout(wheelTimer)
  wheelTimer = setTimeout(() => {
    void turnPage(event.deltaY > 0)
  }, 200)
}

async function loadBookIntoWindow(book: Book) {
  renderedChapterKey = ''
  currentPage.value = 0
  pendingLanding.value = null
  errorMessage.value = ''
  try {
    const loadingTask = readerStore.loadBook(book, false)
    await nextTick()
    await confirmReaderWindowReady()
    await loadingTask
  } catch {
    // loadBook already stores the concrete reason in readerStore.bookLoadError.
  }
}

async function confirmReaderWindowReady() {
  if (!isTauriRuntime() || !isSeparateWindow) return
  await nextTick()
  await invokeRaw('confirm_fish_reader_ready').catch(() => undefined)
}

async function hideReaderWindow() {
  if (isTauriRuntime() && isSeparateWindow) {
    await readerStore.flushProgressToServer(true).catch(() => undefined)
    await invokeRaw('hide_fish_reader_window').catch(() => undefined)
    return
  }
  await readerStore.flushProgressToServer(true).catch(() => undefined)
  await router.replace(resolveReaderReturnPath())
}

function handleLocalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
  if (matchesBrowserShortcut(event, config.key2)) {
    event.preventDefault()
    void turnPage(true)
  } else if (matchesBrowserShortcut(event, config.key1)) {
    event.preventDefault()
    void turnPage(false)
  }
}

function reloadConfigFromStorage(event?: StorageEvent) {
  if (event && event.key !== FISH_BOOK_READER_CONFIG_KEY) return
  Object.assign(config, loadFishBookReaderConfig())
  void applyWindowSettings()
}

async function applyWindowSettings() {
  if (!isTauriRuntime() || !isSeparateWindow) return
  await invokeRaw('configure_fish_reader_shortcuts', {
    key1: config.key1,
    key2: config.key2,
    key3: config.key3,
  }).catch(() => undefined)
  await invokeRaw('set_fish_reader_resizable', { resizable: config.resizable }).catch(() => undefined)
}

async function saveBoundsFromWindow() {
  if (!isSeparateWindow || !currentWindow || !boundsReady || !config.rememberWindowSize) return
  if (boundsTimer) clearTimeout(boundsTimer)
  boundsTimer = setTimeout(async () => {
    try {
      const [position, size, scaleFactor] = await Promise.all([
        currentWindow.outerPosition(),
        currentWindow.innerSize(),
        currentWindow.scaleFactor(),
      ])
      config.windowBounds = {
        width: Math.round(size.width / scaleFactor),
        height: Math.round(size.height / scaleFactor),
        x: Math.round(position.x / scaleFactor),
        y: Math.round(position.y / scaleFactor),
      }
      persistConfig()
    } catch {
      // Ignore a move/resize event racing with window destruction.
    }
  }, 250)
}

function flushKeepalive() {
  void readerStore.flushProgressToServerKeepalive(true).catch(() => undefined)
}

onMounted(async () => {
  document.body.classList.add('fish-book-reading-active')
  window.addEventListener('wheel', handleWheel, { passive: true })
  window.addEventListener('keydown', handleLocalKeydown)
  window.addEventListener('storage', reloadConfigFromStorage)
  window.addEventListener('beforeunload', flushKeepalive)

  if (isTauriRuntime() && isSeparateWindow) {
    await applyWindowSettings()
    if (config.rememberWindowSize) {
      await invokeRaw('set_fish_reader_window_bounds', { bounds: config.windowBounds }).catch(() => undefined)
    }
    unlisteners.push(await listen('fish-reader-next', () => { void turnPage(true) }))
    unlisteners.push(await listen('fish-reader-prev', () => { void turnPage(false) }))
    unlisteners.push(await listen<Book>('fish-reader-book', (event) => {
      void loadBookIntoWindow(event.payload)
    }))
    unlisteners.push(await listen('fish-reader-opened', () => {
      if (readerStore.book) void confirmReaderWindowReady()
    }))
    if (currentWindow) {
      unlistenMoved = await currentWindow.onMoved(() => { void saveBoundsFromWindow() })
      unlistenResized = await currentWindow.onResized(() => { void saveBoundsFromWindow() })
    }
    const book = await invokeRaw<Book | null>('get_fish_reader_book').catch(() => null)
    if (book) await loadBookIntoWindow(book)
    setTimeout(() => { boundsReady = true }, 400)
  }
})

onBeforeRouteLeave(() => {
  void readerStore.flushProgressToServer(true).catch(() => undefined)
  return true
})

onBeforeUnmount(() => {
  document.body.classList.remove('fish-book-reading-active')
  window.removeEventListener('wheel', handleWheel)
  window.removeEventListener('keydown', handleLocalKeydown)
  window.removeEventListener('storage', reloadConfigFromStorage)
  window.removeEventListener('beforeunload', flushKeepalive)
  for (const unlisten of unlisteners) unlisten()
  unlistenMoved?.()
  unlistenResized?.()
  if (dragArrowTimer) clearTimeout(dragArrowTimer)
  if (wheelTimer) clearTimeout(wheelTimer)
  if (boundsTimer) clearTimeout(boundsTimer)
  void readerStore.flushProgressToServerKeepalive(true).catch(() => undefined)
})
</script>

<style scoped>
.fish-reader-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: transparent;
}

.fish-read-board {
  position: relative;
  width: calc(100vw - 20px);
  height: 100vh;
  margin: 0;
  padding: 0 10px;
  overflow: hidden;
  display: flex;
  justify-content: space-between;
  border-radius: 8px;
  color: #fff;
  line-height: 40px;
  box-sizing: border-box;
  user-select: text;
}

.chapter-status {
  position: absolute;
  top: 8px;
  left: 50%;
  z-index: 2;
  max-width: calc(100% - 120px);
  padding: 2px 10px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(15, 17, 22, 0.68);
  color: #fff;
  font-size: 11px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, -4px);
  backdrop-filter: blur(8px);
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.chapter-status.visible {
  opacity: 1;
  transform: translate(-50%, 0);
}

.content {
  width: calc(100vw - 30px);
  flex: 0 1 auto;
  min-width: 0;
  user-select: text;
}

.progress {
  flex: 0 0 auto;
  margin-right: 24px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.progress-left {
  flex: 0 0 auto;
  margin-right: 12px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.close {
  position: absolute;
  right: 10px;
  top: 0;
  width: 30px;
  padding: 0;
  border: 0;
  text-align: center;
  line-height: 40px;
  background: transparent;
  cursor: pointer;
}

.close-icon {
  width: 16px;
  height: 16px;
  vertical-align: middle;
  transition: transform 0.3s ease, color 0.2s ease;
}

.close:hover .close-icon {
  color: #008aff;
  transform: scale(1.3) rotate(180deg);
}

.drag-box {
  display: inline-block;
  margin-right: 10px;
  padding: 0 20px;
  border: 1px dashed #008aff;
  border-radius: 30px;
  color: #008aff;
  line-height: 30px;
  vertical-align: middle;
}

.drag-default {
  color: #008aff;
  transform: scale(1.4);
  margin-right: 10px;
}

.drag-arrow-click {
  animation: dragArrowClickAnim 0.5s ease;
}

.drag-arrow {
  margin-right: 8px;
  font-size: 18px;
}

@keyframes dragArrowClickAnim {
  0% { transform: scale(1); }
  50% { transform: scale(2); }
  100% { transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .close-icon,
  .drag-arrow-click,
  .chapter-status {
    transition: none;
    animation: none;
  }
}
</style>
