<template>
  <div class="dashboard-view">
    <div class="dashboard-scroll">
      <section class="dashboard-hero">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="hero-copy">
          <div class="hero-kicker">
            <span class="pulse-dot"></span>
            FISH-BOOK WORKBENCH
          </div>
          <h1>{{ greeting }}，今天也从容摸鱼。</h1>
          <p>
            保留 Fish-book 的轻松阅读体验，在线搜书、目录解析与换源全部交给
            <strong>Reader</strong> 内核。
          </p>

          <form class="hero-search" role="search" @submit.prevent="submitSearch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              v-model.trim="keyword"
              type="search"
              placeholder="想摸哪本书？输入书名或作者"
              aria-label="在线搜索书名或作者"
            />
            <button type="submit" :disabled="!keyword">全网搜书</button>
          </form>

          <div class="hero-meta">
            <span><b>{{ enabledSourceCount }}</b> 个书源已启用</span>
            <i></i>
            <span><b>{{ discoverableSourceCount }}</b> 个书源支持发现</span>
            <i></i>
            <span>数据仅保存在本机</span>
          </div>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <div class="fish-card">
            <div class="fish-card-top">
              <span class="mini-brand"><FishLogo /></span>
              <div>
                <strong>Reader Engine</strong>
                <small>local-first · online sources</small>
              </div>
            </div>
            <div class="fish-illustration">
              <svg viewBox="0 0 330 120" fill="none">
                <path d="M4 78c45-32 72 32 117 0s72 32 117 0 56 9 88-7" stroke="currentColor" stroke-opacity=".12" stroke-width="2" />
                <path d="M35 95c37-22 64 20 100 0s61 20 97 0 47 5 63-4" stroke="currentColor" stroke-opacity=".07" stroke-width="2" />
                <path d="M106 58c28-31 72-33 104-10l26-15-5 29 17 7-21 10c3 9 2 17-2 25-36 24-88 12-119-18 15 0 26-5 34-14-12-2-22-7-34-14Z" fill="#1687ff" />
                <path d="M124 63c23 5 44 4 67-2" stroke="#b7e1ff" stroke-width="3" stroke-linecap="round" />
                <circle cx="216" cy="56" r="4" fill="#fff" />
                <circle cx="217" cy="56" r="2" fill="#0759d6" />
                <path d="M58 48c7-9 16-8 22-1M67 71c7-8 15-8 21-2" stroke="#59b0ff" stroke-width="3" stroke-linecap="round" />
              </svg>
            </div>
            <div class="fish-card-footer">
              <span><i class="status-dot"></i> 搜索引擎在线</span>
              <span class="engine-pill">Rust + Tauri</span>
            </div>
          </div>
          <div class="floating-chip chip-one">多源并发搜索</div>
          <div class="floating-chip chip-two">本地缓存优先</div>
        </div>
      </section>

      <section class="stat-grid" aria-label="阅读概览">
        <button class="stat-card" type="button" @click="go('/shelf')">
          <span class="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20M4 5.5V19a2 2 0 0 0 2 2h14M8 7h8M8 11h8" /></svg>
          </span>
          <span class="stat-copy">
            <small>本地书架</small>
            <strong>{{ shelfStore.books.length }}</strong>
            <em>本藏书</em>
          </span>
          <svg class="stat-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6" /></svg>
        </button>

        <button class="stat-card" type="button" @click="go('/stats')">
          <span class="stat-icon cyan">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
          </span>
          <span class="stat-copy">
            <small>最近阅读</small>
            <strong>{{ shelfStore.recentBooks.length }}</strong>
            <em>条记录</em>
          </span>
          <svg class="stat-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6" /></svg>
        </button>

        <button class="stat-card" type="button" @click="openSources">
          <span class="stat-icon violet">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" /><path d="m16 8-2 6-6 2 2-6 6-2Z" /></svg>
          </span>
          <span class="stat-copy">
            <small>在线书源</small>
            <strong>{{ enabledSourceCount }}</strong>
            <em>已启用</em>
          </span>
          <svg class="stat-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6" /></svg>
        </button>

        <button class="stat-card" type="button" @click="go('/explore')">
          <span class="stat-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="9" /></svg>
          </span>
          <span class="stat-copy">
            <small>书海发现</small>
            <strong>{{ discoverableSourceCount }}</strong>
            <em>个入口</em>
          </span>
          <svg class="stat-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </section>

      <div class="dashboard-columns">
        <section class="panel continue-panel">
          <header class="panel-header">
            <div>
              <span class="panel-eyebrow">CONTINUE READING</span>
              <h2>继续阅读</h2>
            </div>
            <button type="button" class="text-action" @click="go('/shelf')">
              全部书架
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </header>

          <div v-if="recentBooks.length" class="continue-list">
            <button
              v-for="book in recentBooks"
              :key="`${book.origin}:${book.bookUrl}`"
              type="button"
              class="continue-item"
              :disabled="openingBookUrl === book.bookUrl"
              @click="openBook(book)"
            >
              <span class="continue-cover">
                <BookCover
                  :name="book.name"
                  :author="book.author"
                  :cover-url="book.customCoverUrl || book.coverUrl"
                  :origin="book.origin"
                  variant="mini"
                />
              </span>
              <span class="continue-info">
                <strong>{{ book.name }}</strong>
                <small>{{ book.author || '未知作者' }}</small>
                <span class="progress-line">
                  <i :style="{ width: `${readingPercent(book)}%` }"></i>
                </span>
                <em>{{ book.durChapterTitle || '尚未开始阅读' }}</em>
              </span>
              <span class="continue-read">
                {{ openingBookUrl === book.bookUrl ? '打开中' : '继续读' }}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
              </span>
            </button>
          </div>

          <div v-else class="empty-continue">
            <div class="empty-art">
              <svg viewBox="0 0 72 72" fill="none">
                <rect x="10" y="14" width="52" height="46" rx="12" stroke="currentColor" stroke-width="2" />
                <path d="M23 28h26M23 37h18M23 46h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              </svg>
            </div>
            <div>
              <strong>书架还是空的</strong>
              <p>导入 TXT / EPUB / PDF，或者用 Reader 在线书源搜一本喜欢的书。</p>
            </div>
            <div class="empty-actions">
              <button type="button" class="primary-btn" @click="go('/shelf')">导入本地书</button>
              <button type="button" class="secondary-btn" @click="go('/explore')">逛逛书源</button>
            </div>
          </div>
        </section>

        <aside class="panel shortcut-panel">
          <header class="panel-header">
            <div>
              <span class="panel-eyebrow">QUICK ACTIONS</span>
              <h2>快捷入口</h2>
            </div>
          </header>

          <div class="shortcut-grid">
            <button type="button" class="shortcut-card blue" @click="openSources">
              <span class="shortcut-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20M4 5.5V19a2 2 0 0 0 2 2h14M8 7h9M8 11h6" /></svg>
              </span>
              <strong>管理书源</strong>
              <small>导入、订阅、调试</small>
            </button>
            <button type="button" class="shortcut-card cyan" @click="go('/tools')">
              <span class="shortcut-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-3-3 2.4-2.4Z" /></svg>
              </span>
              <strong>摸鱼工具</strong>
              <small>迷你阅读、老板键</small>
            </button>
            <button type="button" class="shortcut-card violet" @click="go('/rss')">
              <span class="shortcut-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14M6 19h.01" /></svg>
              </span>
              <strong>RSS 订阅</strong>
              <small>文章也能统一阅读</small>
            </button>
            <button type="button" class="shortcut-card amber" @click="go('/stats')">
              <span class="shortcut-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 7v5l3 2" /><circle cx="12" cy="12" r="9" /></svg>
              </span>
              <strong>阅读统计</strong>
              <small>看看今天读了多少</small>
            </button>
          </div>

          <div class="engine-note">
            <span class="note-badge">ONLINE</span>
            <p>在线书源功能由 Reader 提供，支持 Legado JSON 规则、并发搜索、换源、登录与本地缓存。</p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BookCover from '../components/BookCover.vue'
import FishLogo from '../components/FishLogo.vue'
import { useAppStore } from '../stores/app'
import { useBookshelfStore } from '../stores/bookshelf'
import { useReaderStore } from '../stores/reader'
import { useSourceStore } from '../stores/source'
import { openFishBookReaderWindow } from '../utils/fishReaderWindow'
import type { Book } from '../types'

const router = useRouter()
const appStore = useAppStore()
const shelfStore = useBookshelfStore()
const sourceStore = useSourceStore()
const readerStore = useReaderStore()

const keyword = ref('')
const openingBookUrl = ref('')

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
const recentBooks = computed(() => shelfStore.recentBooks.slice(0, 4))
const enabledSourceCount = computed(
  () => sourceStore.sources.filter((source) => source.enabled !== false).length,
)
const discoverableSourceCount = computed(
  () => sourceStore.sources.filter(
    (source) => source.enabled !== false && source.enabledExplore !== false && Boolean(source.exploreUrl),
  ).length,
)

onMounted(() => {
  if (!shelfStore.loaded) {
    void shelfStore.fetchBooks({ prefetch: false }).catch(() => undefined)
  }
  void sourceStore.fetchSources().catch(() => undefined)
})

function submitSearch() {
  if (!keyword.value) return
  shelfStore.startSearch(keyword.value, { scope: 'all', sourceUrl: '' })
  void router.push('/shelf')
}

function go(path: string) {
  void router.push(path)
}

function openSources() {
  appStore.showSourceManager = true
}

function readingPercent(book: Book) {
  const total = Number(book.totalChapterNum || 0)
  if (total > 0) {
    return Math.min(100, Math.max(0, Math.round((Number(book.durChapterIndex || 0) / total) * 100)))
  }
  return book.durChapterTitle ? 12 : 0
}

async function openBook(book: Book) {
  if (openingBookUrl.value) return
  openingBookUrl.value = book.bookUrl
  try {
    if (await openFishBookReaderWindow(book)) return
    void shelfStore.moveBookToFront(book.bookUrl).catch(() => undefined)
    const loadBookTask = readerStore.loadBook(book)
    await router.push('/reader')
    await loadBookTask
  } catch (error) {
    appStore.showToast((error as Error).message || '打开书籍失败', 'error')
    await router.replace('/dashboard')
  } finally {
    openingBookUrl.value = ''
  }
}
</script>

<style scoped>
.dashboard-view {
  height: 100%;
  overflow: auto;
  background:
    radial-gradient(circle at 88% -8%, rgba(22, 119, 255, 0.09), transparent 28%),
    var(--color-bg);
}

.dashboard-scroll {
  width: min(1380px, 100%);
  margin: 0 auto;
  padding: 22px clamp(18px, 3vw, 38px) 42px;
  box-sizing: border-box;
}

.dashboard-hero {
  position: relative;
  isolation: isolate;
  min-height: 310px;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(310px, 0.65fr);
  align-items: center;
  gap: 36px;
  overflow: hidden;
  padding: clamp(30px, 4vw, 52px);
  border: 1px solid color-mix(in srgb, var(--color-primary) 18%, var(--color-border));
  border-radius: 26px;
  background:
    linear-gradient(115deg, color-mix(in srgb, var(--color-bg-elevated) 96%, #0b72ff 4%), var(--color-bg-elevated));
  box-shadow: 0 20px 56px rgba(15, 42, 86, 0.09);
  box-sizing: border-box;
}

.hero-glow {
  position: absolute;
  z-index: -1;
  top: -170px;
  right: 8%;
  width: 470px;
  height: 470px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(20, 137, 255, 0.2), rgba(20, 137, 255, 0) 68%);
  pointer-events: none;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  color: var(--color-primary);
  font-size: 10.5px;
  font-weight: 760;
  letter-spacing: 0.16em;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #21b573;
  box-shadow: 0 0 0 5px rgba(33, 181, 115, 0.12);
}

.hero-copy h1 {
  margin: 0;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(28px, 3.2vw, 46px);
  font-weight: 760;
  line-height: 1.16;
  letter-spacing: -0.045em;
}

.hero-copy > p {
  max-width: 680px;
  margin: 16px 0 24px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.8;
}

.hero-copy > p strong {
  color: var(--color-primary);
  font-weight: 680;
}

.hero-search {
  width: min(620px, 100%);
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 5px 6px 5px 18px;
  border: 1px solid color-mix(in srgb, var(--color-primary) 24%, var(--color-border));
  border-radius: 17px;
  background: var(--color-bg-elevated);
  box-shadow: 0 12px 30px rgba(9, 70, 157, 0.1);
  box-sizing: border-box;
}

.hero-search > svg {
  width: 19px;
  height: 19px;
  flex: 0 0 19px;
  color: var(--color-primary);
}

.hero-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  color: var(--color-text);
  background: transparent;
  font-size: 14px;
}

.hero-search input::placeholder {
  color: var(--color-text-tertiary);
}

.hero-search button {
  align-self: stretch;
  flex: 0 0 auto;
  padding: 0 20px;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(135deg, #229cff, #086cff);
  box-shadow: 0 7px 18px rgba(0, 111, 255, 0.25);
  font-size: 13px;
  font-weight: 680;
  transition: filter var(--duration-fast), opacity var(--duration-fast);
}

.hero-search button:hover:not(:disabled) {
  filter: brightness(1.08);
}

.hero-search button:disabled {
  opacity: 0.4;
  box-shadow: none;
}

.hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 11px;
  margin-top: 15px;
  color: var(--color-text-tertiary);
  font-size: 11.5px;
}

.hero-meta b {
  color: var(--color-text-secondary);
  font-weight: 680;
}

.hero-meta i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--color-text-tertiary);
  opacity: 0.55;
}

.hero-visual {
  position: relative;
  min-height: 238px;
  display: grid;
  place-items: center;
}

.fish-card {
  position: relative;
  width: min(100%, 350px);
  overflow: hidden;
  padding: 17px 17px 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  color: #eaf4ff;
  background:
    radial-gradient(circle at 78% 28%, rgba(42, 157, 255, 0.25), transparent 38%),
    linear-gradient(145deg, #17243b, #0d1523);
  box-shadow: 0 26px 54px rgba(8, 30, 68, 0.3);
  transform: rotate(1deg);
}

.fish-card-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mini-brand {
  width: 33px;
  height: 33px;
}

.fish-card-top div {
  display: flex;
  flex-direction: column;
}

.fish-card-top strong {
  font-size: 12.5px;
}

.fish-card-top small {
  margin-top: 2px;
  color: #7890b1;
  font-size: 8.5px;
  letter-spacing: 0.08em;
}

.fish-illustration {
  height: 125px;
  margin: 7px -5px 5px;
  color: #fff;
}

.fish-illustration svg {
  width: 100%;
  height: 100%;
}

.fish-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 11px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: #8fa6c5;
  font-size: 9.5px;
}

.fish-card-footer span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #35dc92;
  box-shadow: 0 0 9px rgba(53, 220, 146, 0.8);
}

.engine-pill {
  padding: 3px 7px;
  border-radius: 999px;
  color: #8bc7ff;
  background: rgba(40, 145, 255, 0.13);
}

.floating-chip {
  position: absolute;
  padding: 8px 11px;
  border: 1px solid var(--color-border);
  border-radius: 11px;
  color: var(--color-text-secondary);
  background: color-mix(in srgb, var(--color-bg-elevated) 88%, transparent);
  box-shadow: 0 10px 24px rgba(9, 38, 84, 0.12);
  backdrop-filter: blur(12px);
  font-size: 10px;
  font-weight: 620;
}

.chip-one {
  top: 1px;
  right: -2px;
}

.chip-two {
  bottom: -13px;
  left: 24px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin: 16px 0;
}

.stat-card {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
  border: 1px solid var(--color-border-light);
  border-radius: 17px;
  color: var(--color-text);
  background: var(--color-bg-elevated);
  text-align: left;
  box-shadow: 0 5px 18px rgba(19, 43, 77, 0.035);
  transition: transform 180ms var(--ease-out), border-color 180ms, box-shadow 180ms;
}

.stat-card:hover {
  border-color: color-mix(in srgb, var(--color-primary) 34%, var(--color-border));
  box-shadow: 0 12px 28px rgba(18, 73, 150, 0.09);
  transform: translateY(-2px);
}

.stat-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  border-radius: 13px;
}

.stat-icon svg {
  width: 20px;
  height: 20px;
}

.stat-icon.blue { color: #1677ff; background: rgba(22, 119, 255, 0.11); }
.stat-icon.cyan { color: #0a9d95; background: rgba(10, 157, 149, 0.11); }
.stat-icon.violet { color: #7559e8; background: rgba(117, 89, 232, 0.11); }
.stat-icon.amber { color: #d78b16; background: rgba(215, 139, 22, 0.12); }

.stat-copy {
  min-width: 0;
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: baseline;
  column-gap: 5px;
}

.stat-copy small {
  grid-column: 1 / -1;
  margin-bottom: 2px;
  color: var(--color-text-tertiary);
  font-size: 10.5px;
}

.stat-copy strong {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 740;
  line-height: 1.1;
  letter-spacing: -0.04em;
}

.stat-copy em {
  color: var(--color-text-tertiary);
  font-size: 10px;
  font-style: normal;
}

.stat-arrow {
  width: 16px;
  height: 16px;
  margin-left: auto;
  color: var(--color-text-tertiary);
  opacity: 0.5;
}

.dashboard-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(330px, 0.7fr);
  gap: 16px;
}

.panel {
  min-width: 0;
  padding: 22px;
  border: 1px solid var(--color-border-light);
  border-radius: 20px;
  background: var(--color-bg-elevated);
  box-shadow: 0 6px 22px rgba(19, 43, 77, 0.035);
}

.panel-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 17px;
}

.panel-eyebrow {
  color: var(--color-primary);
  font-size: 9px;
  font-weight: 760;
  letter-spacing: 0.14em;
}

.panel-header h2 {
  margin: 3px 0 0;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.text-action {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--color-text-tertiary);
  font-size: 11.5px;
}

.text-action:hover {
  color: var(--color-primary);
}

.text-action svg {
  width: 14px;
  height: 14px;
}

.continue-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.continue-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 14px;
  color: var(--color-text);
  text-align: left;
  transition: background var(--duration-fast), border-color var(--duration-fast), transform var(--duration-fast);
}

.continue-item:hover:not(:disabled) {
  border-color: var(--color-border-light);
  background: var(--color-bg-hover);
  transform: translateX(2px);
}

.continue-cover {
  width: 42px;
  height: 56px;
  flex: 0 0 42px;
  overflow: hidden;
  border-radius: 7px;
  box-shadow: 0 5px 12px rgba(11, 31, 67, 0.15);
}

.continue-info {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.continue-info strong {
  overflow: hidden;
  font-size: 13px;
  font-weight: 660;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.continue-info small {
  margin-top: 1px;
  color: var(--color-text-tertiary);
  font-size: 10px;
}

.progress-line {
  height: 3px;
  margin: 8px 0 5px;
  overflow: hidden;
  border-radius: 99px;
  background: var(--color-bg-sunken);
}

.progress-line i {
  display: block;
  height: 100%;
  min-width: 2px;
  border-radius: inherit;
  background: linear-gradient(90deg, #1677ff, #54b4ff);
}

.continue-info em {
  overflow: hidden;
  color: var(--color-text-tertiary);
  font-size: 9.5px;
  font-style: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.continue-read {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: 0 0 auto;
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 620;
}

.continue-read svg {
  width: 13px;
  height: 13px;
}

.empty-continue {
  min-height: 190px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border: 1px dashed var(--color-border);
  border-radius: 15px;
  color: var(--color-text-secondary);
}

.empty-art {
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  color: var(--color-primary);
  background: var(--color-primary-bg);
}

.empty-art svg {
  width: 42px;
  height: 42px;
}

.empty-continue > div:nth-child(2) {
  min-width: 0;
  flex: 1;
}

.empty-continue strong {
  display: block;
  margin-bottom: 5px;
  color: var(--color-text);
  font-size: 13px;
}

.empty-continue p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
}

.empty-actions {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.primary-btn,
.secondary-btn {
  min-width: 86px;
  padding: 8px 11px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 640;
}

.primary-btn {
  color: #fff;
  background: linear-gradient(135deg, #229cff, #086cff);
}

.secondary-btn {
  color: var(--color-text-secondary);
  background: var(--color-bg-sunken);
}

.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.shortcut-card {
  min-height: 105px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 13px;
  border: 1px solid var(--color-border-light);
  border-radius: 14px;
  color: var(--color-text);
  background: color-mix(in srgb, var(--color-bg-sunken) 45%, var(--color-bg-elevated));
  text-align: left;
  transition: border-color var(--duration-fast), transform var(--duration-fast), box-shadow var(--duration-fast);
}

.shortcut-card:hover {
  border-color: color-mix(in srgb, var(--color-primary) 26%, var(--color-border));
  box-shadow: 0 9px 20px rgba(12, 53, 111, 0.07);
  transform: translateY(-2px);
}

.shortcut-icon {
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  margin-bottom: 10px;
  border-radius: 10px;
}

.shortcut-icon svg {
  width: 16px;
  height: 16px;
}

.shortcut-card.blue .shortcut-icon { color: #1677ff; background: rgba(22, 119, 255, 0.11); }
.shortcut-card.cyan .shortcut-icon { color: #0b9c94; background: rgba(11, 156, 148, 0.11); }
.shortcut-card.violet .shortcut-icon { color: #7458e5; background: rgba(116, 88, 229, 0.11); }
.shortcut-card.amber .shortcut-icon { color: #cf8517; background: rgba(207, 133, 23, 0.12); }

.shortcut-card strong {
  font-size: 12px;
  font-weight: 670;
}

.shortcut-card small {
  margin-top: 3px;
  color: var(--color-text-tertiary);
  font-size: 9.5px;
}

.engine-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 13px;
  padding: 11px 12px;
  border-radius: 12px;
  background: var(--color-primary-bg);
}

.note-badge {
  flex: 0 0 auto;
  margin-top: 1px;
  padding: 2px 5px;
  border-radius: 5px;
  color: #fff;
  background: var(--color-primary);
  font-size: 7.5px;
  font-weight: 780;
  letter-spacing: 0.07em;
}

.engine-note p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 10px;
  line-height: 1.6;
}

@media (max-width: 1180px) {
  .dashboard-hero {
    grid-template-columns: 1fr;
  }

  .hero-visual {
    display: none;
  }

  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-columns {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .dashboard-scroll {
    padding: 12px 12px 108px;
  }

  .dashboard-hero {
    padding: 24px 19px;
    border-radius: 20px;
  }

  .hero-copy h1 {
    font-size: 28px;
  }

  .hero-search {
    min-height: 48px;
  }

  .hero-search button {
    padding: 0 12px;
  }

  .stat-grid {
    gap: 9px;
  }

  .stat-card {
    padding: 12px;
  }

  .stat-icon {
    width: 36px;
    height: 36px;
    flex-basis: 36px;
  }

  .stat-arrow {
    display: none;
  }

  .panel {
    padding: 16px;
  }

  .empty-continue {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .empty-actions {
    width: 100%;
    flex-direction: row;
  }

  .continue-read {
    display: none;
  }
}
</style>
