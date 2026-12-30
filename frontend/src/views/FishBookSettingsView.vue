<template>
  <div class="fish-settings-view">
    <div class="settings-scroll">
      <h1>设置</h1>
      <div class="settings-shell">
        <div class="settings-tabs" role="tablist">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.key"
            :class="{ active: activeTab === tab.key }"
            @click="switchTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div v-if="activeTab === 'reader'" class="tab-panel reader-panel">
          <div class="form-row">
            <label>
              每页字数
              <span class="row-current">{{ config.wordsPerPage }} 字</span>
            </label>
            <div class="control words-control">
              <div class="slider-wrap has-marks">
                <input v-model.number="wordsPerPageModel" type="range" min="5" max="500" step="1" aria-label="每页字数" />
                <div class="slider-marks">
                  <span style="left: 7.07%" class="recommended">推荐40</span>
                  <span style="left: 19.19%">100</span>
                  <span style="left: 39.39%">200</span>
                  <span style="left: 59.6%">300</span>
                  <span style="left: 79.8%">400</span>
                  <span style="left: 100%">500</span>
                </div>
              </div>
              <label class="word-count-input">
                <input
                  v-model.number="wordsPerPageModel"
                  type="number"
                  min="5"
                  max="500"
                  step="1"
                  inputmode="numeric"
                  aria-label="每页字数输入"
                />
                <span>字</span>
              </label>
            </div>
          </div>

          <div class="form-row color-row">
            <label>字体颜色</label>
            <div class="control color-pair">
              <span class="color-box">
                <input v-model="config.textColor" type="color" aria-label="字体颜色" />
                <input v-model.trim="config.textColor" class="color-text" maxlength="7" aria-label="字体颜色值" />
              </span>
              <span class="inline-label">背景色</span>
              <span class="color-box">
                <input v-model="config.textBgColor" type="color" aria-label="背景色" />
                <input v-model.trim="config.textBgColor" class="color-text" maxlength="7" aria-label="背景色值" />
              </span>
            </div>
          </div>

          <div class="form-row">
            <label>整体透明度</label>
            <div class="control wide">
              <div class="slider-wrap has-marks">
                <input v-model.number="config.bgOpacity" type="range" min="0.1" max="1" step="0.01" />
                <div class="slider-marks">
                  <span style="left: 0%">0.1</span>
                  <span style="left: 44.44%">0.5</span>
                  <span style="left: 66.67%" class="recommended">极致体验</span>
                  <span style="left: 100%">1</span>
                </div>
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>背景透明度</label>
            <div class="control wide">
              <div class="slider-wrap has-marks">
                <input v-model.number="config.bgColorOpacity" type="range" min="0" max="1" step="0.01" />
                <div class="slider-marks">
                  <span style="left: 0%">0</span>
                  <span style="left: 10%">0.1</span>
                  <span style="left: 40%" class="recommended">极致体验</span>
                  <span style="left: 70%">0.7</span>
                  <span style="left: 100%">1</span>
                </div>
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>字体大小</label>
            <div class="control wide">
              <div class="slider-wrap ticked">
                <input v-model.number="config.fontSize" type="range" min="12" max="30" step="1" />
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>字体间距</label>
            <div class="control wide">
              <div class="slider-wrap ticked">
                <input v-model.number="config.letterSpacing" type="range" min="0" max="20" step="0.5" />
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>行距</label>
            <div class="control wide">
              <div class="slider-wrap ticked">
                <input v-model.number="config.lineHeight" type="range" min="16" max="120" step="1" />
              </div>
            </div>
          </div>

          <div class="form-row">
            <label>阅读器</label>
            <div class="control inline-checks">
              <label class="check-line">
                <input v-model="config.resizable" type="checkbox" />
                <span class="custom-check"></span>
                允许调整宽高
              </label>
              <label class="check-line" title="开启后将不再过滤换行符，请手动将 Mini 阅读窗口拉高，调整合适的翻页字数和行距。">
                <input v-model="config.novelFormat" type="checkbox" />
                <span class="custom-check"></span>
                显示小说原格式
              </label>
            </div>
          </div>

          <div class="form-row">
            <label>阅读进度</label>
            <div class="control inline-checks">
              <label class="check-line">
                <input v-model="config.progressVisible" type="checkbox" />
                <span class="custom-check"></span>
                显示阅读进度
              </label>
              <button
                type="button"
                class="text-switch"
                :class="{ on: config.progressPosition }"
                @click="config.progressPosition = !config.progressPosition"
              >
                <span class="switch-track"><i></i></span>
                {{ config.progressPosition ? '居右显示进度' : '居左显示进度' }}
              </button>
            </div>
          </div>

          <div class="form-row">
            <label>滚轮翻页</label>
            <div class="control">
              <label class="check-line" title="开启鼠标滚轮翻页后，Mini 阅读器正文区域将无法拖动；可通过拖动进度文字移动窗口。">
                <input v-model="config.scrollWheelPageLockOfMini" type="checkbox" />
                <span class="custom-check"></span>
                开启鼠标滚轮翻页
                <span class="info-dot">i</span>
              </label>
            </div>
          </div>

          <div class="form-row">
            <label>自动翻页</label>
            <div class="control auto-control">
              <div class="number-box">
                <input
                  v-model.number="config.autoPageInterval"
                  type="number"
                  min="0.5"
                  max="999"
                  step="0.5"
                  :disabled="config.autoPage"
                />
                <span>秒 / 每页</span>
              </div>
              <button
                type="button"
                class="auto-start-btn"
                :class="{ running: config.autoPage }"
                @click="toggleAutoPage"
              >
                {{ config.autoPage ? '停止' : '开始' }}
              </button>
            </div>
          </div>

          <div class="form-row">
            <label>字体样式</label>
            <div class="control font-control">
              <select v-model="config.fontFamilyOfMini" :style="{ fontFamily: config.fontFamilyOfMini }">
                <option v-for="font in fonts" :key="font" :value="font" :style="{ fontFamily: font }">
                  {{ font }}
                </option>
              </select>
              <button type="button" class="refresh-fonts" @click="refreshFonts">
                <span class="refresh-icon">⟳</span>
                刷新字体库
              </button>
            </div>
          </div>

          <div class="form-row">
            <label>窗口记忆</label>
            <div class="control">
              <label class="check-line" title="开启后，下次打开 Fish-book 阅读器，会自动回到上一次的位置。">
                <input v-model="config.rememberWindowSize" type="checkbox" />
                <span class="custom-check"></span>
                开启窗口位置、宽高记忆
                <span class="info-dot">i</span>
              </label>
              <button type="button" class="link-btn" @click="resetWindowBounds">恢复初始窗口</button>
            </div>
          </div>

          <div class="settings-actions">
            <button type="button" class="primary-action" @click="resetDefaults">恢复默认设置</button>
            <button type="button" class="secondary-action" @click="shareConfig">
              <span>⇗</span> 分享我的配置
            </button>
            <button type="button" class="secondary-action" @click="openLoadModal">
              <span>☁</span> 加载配置
            </button>
          </div>

          <div class="tip-banner">
            <span class="tip-icon">i</span>
            <span>支持调整“背景透明度”，调整为 0，则只显示文字（推荐），支持鼠标滚轮翻页</span>
          </div>
        </div>

        <div v-else-if="activeTab === 'app'" class="tab-panel simple-panel">
          <div class="setting-card">
            <h2>软件外观</h2>
            <p>应用整体主题：{{ appStore.theme === 'dark' ? '深色' : '浅色' }}</p>
            <button type="button" class="secondary-action" @click="appStore.toggleTheme()">切换明暗主题</button>
          </div>
          <div class="setting-card">
            <h2>关闭行为</h2>
            <label class="check-line">
              <input :checked="appStore.closeToTray" type="checkbox" @change="appStore.setCloseToTray(!appStore.closeToTray)" />
              <span class="custom-check"></span>
              关闭主窗口时隐藏到系统托盘
            </label>
          </div>
          <div class="setting-card sidebar-pages-card">
            <h2>侧边栏页面</h2>
            <p>关闭后会在左侧导航中隐藏对应页面，设置本身始终保持显示。</p>
            <div class="sidebar-page-list">
              <div v-for="option in sidebarPageOptions" :key="option.key" class="sidebar-page-row">
                <span>
                  <strong>{{ option.label }}</strong>
                  <small>{{ option.description }}</small>
                </span>
                <button
                  type="button"
                  class="sidebar-page-switch"
                  :class="{ on: appStore.isSidebarPageVisible(option.key) }"
                  role="switch"
                  :aria-checked="appStore.isSidebarPageVisible(option.key)"
                  :aria-label="`${appStore.isSidebarPageVisible(option.key) ? '关闭' : '开启'}${option.label}`"
                  @click="appStore.setSidebarPageVisible(option.key, !appStore.isSidebarPageVisible(option.key))"
                >
                  <i></i>
                </button>
              </div>
            </div>
          </div>
          <div class="setting-card">
            <h2>更多应用设置</h2>
            <p>网络代理、WebDAV、数据备份和窗口高级选项仍位于原有设置抽屉。</p>
            <button type="button" class="secondary-action" @click="appStore.showSettingsDrawer = true">打开完整应用设置</button>
          </div>
        </div>

        <div v-else-if="activeTab === 'shortcuts'" class="tab-panel shortcuts-panel">
          <div class="shortcut-row">
            <span>上一页</span>
            <input
              :value="isRecording === 'key1' ? '请按下新的快捷键…' : formatShortcut(config.key1)"
              readonly
              @focus="isRecording = 'key1'"
              @blur="isRecording = null"
              @keydown="captureShortcut('key1', $event)"
            />
          </div>
          <div class="shortcut-row">
            <span>下一页</span>
            <input
              :value="isRecording === 'key2' ? '请按下新的快捷键…' : formatShortcut(config.key2)"
              readonly
              @focus="isRecording = 'key2'"
              @blur="isRecording = null"
              @keydown="captureShortcut('key2', $event)"
            />
          </div>
          <div class="shortcut-row">
            <span>老板键（阅读器显示 / 隐藏）</span>
            <input
              :value="isRecording === 'key3' ? '请按下新的快捷键…' : formatShortcut(config.key3)"
              readonly
              @focus="isRecording = 'key3'"
              @blur="isRecording = null"
              @keydown="captureShortcut('key3', $event)"
            />
          </div>
          <div class="settings-actions">
            <button type="button" class="primary-action" @click="resetShortcuts">恢复默认快捷键</button>
          </div>
        </div>

        <div v-else-if="activeTab === 'update'" class="tab-panel simple-panel">
          <div class="setting-card">
            <h2>检测更新</h2>
            <p>更新源：<code>Eyelicy/fish-book-reader</code> GitHub Releases。启动时自动检查，下载后校验安装包并自动安装。</p>
            <UpdateSettingsPanel />
          </div>
        </div>

        <div v-else-if="activeTab === 'changelog'" class="tab-panel simple-panel changelog-panel">
          <div class="changelog-toolbar">
            <div>
              <h2>更新日志</h2>
              <p>内容实时读取自 GitHub Releases。</p>
            </div>
            <button
              type="button"
              class="link-btn"
              :disabled="releaseHistoryLoading"
              @click="loadReleaseHistory(true)"
            >
              {{ releaseHistoryLoading ? '加载中…' : '刷新' }}
            </button>
          </div>
          <div v-if="releaseHistoryLoading && releaseHistory.length === 0" class="setting-card changelog-state">
            正在读取发布记录…
          </div>
          <div v-else-if="releaseHistoryError && releaseHistory.length === 0" class="setting-card changelog-state">
            <p>{{ releaseHistoryError }}</p>
            <button type="button" class="secondary-action" @click="loadReleaseHistory(true)">重试</button>
          </div>
          <template v-else>
            <p v-if="releaseHistoryError" class="changelog-error">
              刷新失败：{{ releaseHistoryError }}
              <button type="button" class="link-btn" @click="loadReleaseHistory(true)">重试</button>
            </p>
            <div v-if="releaseHistory.length === 0 && !releaseHistoryLoading" class="setting-card changelog-state">
              暂无发布记录。
            </div>
            <article
              v-for="release in releaseHistory"
              :key="release.tagName"
              class="setting-card release-card"
            >
              <header class="release-card-head">
                <div>
                  <h2>{{ release.tagName }}</h2>
                  <p v-if="release.name && release.name !== release.tagName">{{ release.name }}</p>
                </div>
                <time v-if="formatReleaseDate(release.publishedAt)" class="release-date">
                  {{ formatReleaseDate(release.publishedAt) }}
                </time>
              </header>
              <ReleaseNotes :notes="release.notes" />
              <footer v-if="release.htmlUrl" class="release-card-foot">
                <a :href="release.htmlUrl" target="_blank" rel="noopener noreferrer">
                  在 GitHub 查看 <span aria-hidden="true">↗</span>
                </a>
              </footer>
            </article>
          </template>
        </div>
      </div>
    </div>

    <div v-if="shareModal.open" class="modal-mask" @click.self="shareModal.open = false">
      <div class="fish-modal">
        <header>
          <strong>分享我的配置</strong>
          <button type="button" @click="shareModal.open = false">×</button>
        </header>
        <p class="modal-highlight">
          {{ shareModal.copied ? '已复制成功，赶快去分享吧！😇' : '复制失败了，请手动复制下方配置。' }}
        </p>
        <textarea :value="shareModal.value" readonly @focus="selectAll"></textarea>
        <footer><button type="button" class="primary-action" @click="shareModal.open = false">已完成复制</button></footer>
      </div>
    </div>

    <div v-if="loadModal.open" class="modal-mask" @click.self="loadModal.open = false">
      <div class="fish-modal">
        <header>
          <strong>加载配置</strong>
          <button type="button" @click="loadModal.open = false">×</button>
        </header>
        <p class="modal-highlight">将别人分享的『配置』粘贴到下方输入框，点击加载😇</p>
        <textarea v-model="loadModal.value" placeholder="粘贴 Fish-book 配置"></textarea>
        <footer>
          <button type="button" class="secondary-action" @click="loadModal.open = false">取消</button>
          <button type="button" class="primary-action" @click="applyLoadedConfig">加载</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { invokeRaw } from '../api/invoke'
import { isTauriRuntime } from '../api/transport'
import { getReleaseHistory } from '../api/update'
import ReleaseNotes from '../components/ReleaseNotes.vue'
import UpdateSettingsPanel from '../components/UpdateSettingsPanel.vue'
import { useAppStore } from '../stores/app'
import type { ReleaseHistoryItem } from '../types'
import {
  DEFAULT_FISH_BOOK_READER_CONFIG,
  decodeFishBookReaderShareConfig,
  encodeFishBookReaderShareConfig,
  loadFishBookReaderConfig,
  normalizeFishBookReaderConfig,
  resetFishBookReaderBookConfig,
  resetFishBookReaderShortcuts,
  saveFishBookReaderConfig,
  type FishBookReaderConfig,
} from '../utils/fishBookReader'
import { formatReleaseDate } from '../utils/releaseNotes'
import { SIDEBAR_PAGE_OPTIONS } from '../utils/sidebarPages'

type TabKey = 'reader' | 'app' | 'shortcuts' | 'update' | 'changelog'
type ShortcutKey = 'key1' | 'key2' | 'key3'

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'reader', label: '小说阅读器' },
  { key: 'app', label: '软件设置' },
  { key: 'shortcuts', label: '快捷键' },
  { key: 'update', label: '检测更新' },
  { key: 'changelog', label: '更新日志' },
]

const appStore = useAppStore()
const config = reactive<FishBookReaderConfig>(loadFishBookReaderConfig())
const wordsPerPageModel = computed({
  get: () => config.wordsPerPage,
  set: (value: number) => {
    const numeric = Number(value)
    config.wordsPerPage = Number.isFinite(numeric)
      ? Math.min(500, Math.max(5, Math.round(numeric)))
      : 40
  },
})
const activeTab = ref<TabKey>('reader')
const isRecording = ref<ShortcutKey | null>(null)
const fonts = ref(['微软雅黑', '楷体', '宋体', '黑体', '仿宋', '等线', 'Arial', 'Segoe UI'])
const sidebarPageOptions = SIDEBAR_PAGE_OPTIONS
const shareModal = reactive({ open: false, value: '', copied: false })
const loadModal = reactive({ open: false, value: '' })
const releaseHistory = ref<ReleaseHistoryItem[]>([])
const releaseHistoryLoading = ref(false)
const releaseHistoryError = ref('')
let releaseHistoryLoaded = false
let releaseHistoryRequestId = 0

let applyTimer: ReturnType<typeof setTimeout> | null = null

function switchTab(tab: TabKey) {
  activeTab.value = tab
  if (tab === 'changelog' && !releaseHistoryLoaded && !releaseHistoryLoading.value) {
    void loadReleaseHistory(false)
  }
}

async function loadReleaseHistory(force = false) {
  if (releaseHistoryLoading.value) return
  releaseHistoryLoading.value = true
  releaseHistoryError.value = ''
  const requestId = ++releaseHistoryRequestId
  try {
    const releases = await getReleaseHistory(force)
    if (requestId !== releaseHistoryRequestId) return
    releaseHistory.value = releases
    releaseHistoryLoaded = true
  } catch (error) {
    if (requestId !== releaseHistoryRequestId) return
    releaseHistoryError.value = (error as Error).message || '更新日志加载失败'
    // 发布历史接口失败时，用版本检查里已经拿到的发布说明兜底。
    const latest = appStore.versionUpdate
    if (releaseHistory.value.length === 0 && latest?.releaseNotes?.trim()) {
      releaseHistory.value = [{
        tagName: latest.latestVersion || latest.currentVersion,
        name: latest.latestName,
        htmlUrl: latest.releaseUrl || '',
        publishedAt: latest.publishedAt,
        notes: latest.releaseNotes,
      }]
    }
  } finally {
    if (requestId === releaseHistoryRequestId) releaseHistoryLoading.value = false
  }
}

function formatShortcut(shortcut: string) {
  return shortcut.replace(/CommandOrControl/gi, 'Ctrl / Command').replace(/\+/g, ' + ')
}

function persistAndApply() {
  saveFishBookReaderConfig(JSON.parse(JSON.stringify(config)) as FishBookReaderConfig)
  if (applyTimer) clearTimeout(applyTimer)
  applyTimer = setTimeout(() => { void applyBackendSettings() }, 120)
}

async function applyBackendSettings() {
  if (!isTauriRuntime()) return
  await invokeRaw('configure_fish_reader_shortcuts', {
    key1: config.key1,
    key2: config.key2,
    key3: config.key3,
  }).catch(() => undefined)
  await invokeRaw('set_fish_reader_resizable', { resizable: config.resizable }).catch(() => undefined)
}

watch(config, persistAndApply, { deep: true })

onBeforeUnmount(() => {
  releaseHistoryRequestId += 1
  if (applyTimer) clearTimeout(applyTimer)
  if (config.autoPage && isTauriRuntime()) {
    void invokeRaw('stop_fish_reader_auto_page').catch(() => undefined)
  }
})

async function toggleAutoPage() {
  if (config.autoPage) {
    config.autoPage = false
    if (isTauriRuntime()) await invokeRaw('stop_fish_reader_auto_page').catch(() => undefined)
    appStore.showToast('已停止', 'success')
    return
  }
  config.autoPage = true
  if (isTauriRuntime()) {
    await invokeRaw('start_fish_reader_auto_page', { intervalSeconds: config.autoPageInterval })
      .catch((error) => appStore.showToast((error as Error).message || '自动翻页开启失败', 'error'))
  }
  appStore.showToast('已开启自动翻页', 'success')
}

function resetDefaults() {
  if (config.autoPage && isTauriRuntime()) void invokeRaw('stop_fish_reader_auto_page').catch(() => undefined)
  Object.assign(config, resetFishBookReaderBookConfig(config))
  appStore.showToast('已恢复默认配置', 'success')
}

function resetShortcuts() {
  Object.assign(config, resetFishBookReaderShortcuts(config))
  appStore.showToast('已恢复默认配置', 'success')
}

function resetWindowBounds() {
  const { width, height } = DEFAULT_FISH_BOOK_READER_CONFIG.windowBounds
  const x = Math.max(0, Math.floor((window.screen.availWidth - width) / 2))
  config.windowBounds = { width, height, x, y: 0 }
  if (isTauriRuntime()) {
    void invokeRaw('set_fish_reader_window_bounds', { bounds: config.windowBounds }).catch(() => undefined)
  }
  appStore.showToast('已恢复初始状态', 'success')
}

function refreshFonts() {
  const all = ['微软雅黑', '楷体', '宋体', '黑体', '仿宋', '等线', 'Arial', 'Segoe UI', 'Calibri', 'Consolas']
  fonts.value = [...all].sort(() => Math.random() - 0.5)
  appStore.showToast('字体库已刷新', 'success')
}

function captureShortcut(key: ShortcutKey, event: KeyboardEvent) {
  event.preventDefault()
  event.stopPropagation()
  if (event.key === 'Escape') {
    isRecording.value = null
    ;(event.target as HTMLInputElement).blur()
    return
  }
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) return
  const parts: string[] = []
  if (event.ctrlKey) parts.push('ctrl')
  if (event.altKey) parts.push('alt')
  if (event.shiftKey) parts.push('shift')
  if (parts.length === 0) {
    appStore.showToast('快捷键需要搭配 Ctrl、Alt 或 Shift', 'warning')
    return
  }
  parts.push(event.key.toLowerCase())
  const value = parts.join(' + ')
  if ((Object.keys(config) as Array<keyof FishBookReaderConfig>)
    .filter((name): name is ShortcutKey => ['key1', 'key2', 'key3'].includes(name))
    .some((name) => name !== key && config[name] === value)) {
    appStore.showToast('快捷键重复！', 'error')
    return
  }
  config[key] = value
  isRecording.value = null
  ;(event.target as HTMLInputElement).blur()
}

async function shareConfig() {
  shareModal.value = encodeFishBookReaderShareConfig(config)
  try {
    await navigator.clipboard.writeText(shareModal.value)
    shareModal.copied = true
  } catch {
    shareModal.copied = false
  }
  shareModal.open = true
}

function openLoadModal() {
  loadModal.value = ''
  loadModal.open = true
}

function applyLoadedConfig() {
  const decoded = decodeFishBookReaderShareConfig(loadModal.value)
  if (!decoded) {
    appStore.showToast('配置无效哦，请确保复制了配置的完整内容', 'error')
    return
  }
  const current = normalizeFishBookReaderConfig(config)
  const normalized = normalizeFishBookReaderConfig({ ...current, ...decoded })
  normalized.key1 = current.key1
  normalized.key2 = current.key2
  normalized.key3 = current.key3
  normalized.autoPage = false
  Object.assign(config, normalized)
  loadModal.open = false
  appStore.showToast('加载成功', 'success')
}

function selectAll(event: FocusEvent) {
  ;(event.target as HTMLTextAreaElement).select()
}
</script>

<style scoped>
.fish-settings-view {
  --fs-bg: #f3f6fb;
  --fs-glow: rgba(22, 119, 255, 0.08);
  --fs-text: #182033;
  --fs-heading: #182033;
  --fs-text-secondary: #44526b;
  --fs-text-muted: #647189;
  --fs-text-faint: #7b879b;
  --fs-accent: #1677ff;
  --fs-accent-fill: #1677ff;
  --fs-accent-ring: rgba(22, 119, 255, 0.16);
  --fs-border: #d3dcea;
  --fs-border-soft: #e3e9f2;
  --fs-tab-border: #dce4ef;
  --fs-surface: #ffffff;
  --fs-card: #ffffff;
  --fs-swatch-bg: #ffffff;
  --fs-button: #eaf0f8;
  --fs-textarea: #f7f9fc;
  --fs-switch-off: #cbd5e3;
  --fs-switch-knob: #ffffff;
  --fs-check-border: #b6c3d6;
  --fs-tip-bg: #e8f2ff;
  --fs-tip-text: #2a5a94;
  --fs-code: #1677ff;
  --fs-divider: rgba(21, 40, 72, 0.08);
  --fs-modal-mask: rgba(15, 23, 42, 0.38);
  --fs-modal-bg: #ffffff;
  --fs-modal-border: #dde5f0;
  --fs-modal-shadow: 0 26px 80px rgba(15, 30, 60, 0.22);
  --fs-on-accent: #ffffff;
  --fs-danger: #d14949;
  --fs-knob-shadow: 0 1px 3px rgba(15, 30, 60, 0.22);
  height: 100%;
  overflow: auto;
  background:
    radial-gradient(circle at 80% 0%, var(--fs-glow), transparent 30%),
    var(--fs-bg);
  color: var(--fs-text);
}

[data-theme='dark'] .fish-settings-view {
  --fs-bg: #14171d;
  --fs-glow: rgba(24, 118, 255, 0.06);
  --fs-text: #d8dde6;
  --fs-heading: #b8bdc8;
  --fs-text-secondary: #abb1bd;
  --fs-text-muted: #8f96a3;
  --fs-text-faint: #7e8592;
  --fs-accent: #258cff;
  --fs-accent-fill: #258cff;
  --fs-accent-ring: rgba(37, 140, 255, 0.16);
  --fs-border: #3a3f49;
  --fs-border-soft: #292e37;
  --fs-tab-border: #2a2e36;
  --fs-surface: #1d2026;
  --fs-card: #191c22;
  --fs-swatch-bg: #24272e;
  --fs-button: #292c33;
  --fs-textarea: #15181d;
  --fs-switch-off: #30343c;
  --fs-switch-knob: #a8adb7;
  --fs-check-border: #4a505a;
  --fs-tip-bg: #16263d;
  --fs-tip-text: #b4cbee;
  --fs-code: #68b4ff;
  --fs-divider: rgba(255, 255, 255, 0.065);
  --fs-modal-mask: rgba(0, 0, 0, 0.62);
  --fs-modal-bg: #1b1d22;
  --fs-modal-border: rgba(255, 255, 255, 0.1);
  --fs-modal-shadow: 0 26px 80px rgba(0, 0, 0, 0.48);
  --fs-on-accent: #ffffff;
  --fs-danger: #d94343;
  --fs-knob-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}

.settings-scroll {
  min-height: 100%;
  padding: 26px clamp(26px, 5vw, 70px) 48px;
  box-sizing: border-box;
}

.settings-scroll > h1 {
  margin: 0 0 13px;
  color: var(--fs-heading);
  font-size: 25px;
  font-weight: 720;
  letter-spacing: 0.02em;
}

.settings-shell {
  width: min(760px, 100%);
}

.settings-tabs {
  display: flex;
  align-items: center;
  gap: 26px;
  border-bottom: 1px solid var(--fs-tab-border);
}

.settings-tabs button {
  position: relative;
  padding: 12px 0 13px;
  color: var(--fs-text-muted);
  font-size: 13px;
  font-weight: 560;
}

.settings-tabs button.active {
  color: var(--fs-accent);
}

.settings-tabs button.active::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 2px;
  background: var(--fs-accent);
}

.tab-panel {
  padding: 28px 0 0;
}

.reader-panel {
  padding-bottom: 32px;
}

.form-row {
  min-height: 51px;
  display: flex;
  align-items: flex-start;
  margin-bottom: 11px;
}

.form-row > label {
  width: 112px;
  flex: 0 0 112px;
  padding-top: 7px;
  color: var(--fs-text-secondary);
  font-size: 12.5px;
  text-align: right;
  box-sizing: border-box;
}

.row-current {
  display: block;
  margin-top: 4px;
  color: var(--fs-accent);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}

.control {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 22px;
}

.control.wide {
  width: min(520px, calc(100vw - 260px));
}

.control.words-control {
  width: min(610px, calc(100vw - 180px));
  gap: 14px;
}

.words-control .slider-wrap {
  min-width: 0;
  flex: 1 1 auto;
}

.word-count-input {
  height: 34px;
  display: inline-flex;
  align-items: center;
  flex: 0 0 88px;
  padding: 0 8px 0 10px;
  border: 1px solid var(--fs-border);
  border-radius: 5px;
  background: var(--fs-surface);
  box-sizing: border-box;
}

.word-count-input:focus-within {
  border-color: var(--fs-accent);
  box-shadow: 0 0 0 2px var(--fs-accent-ring);
}

.word-count-input input {
  width: 48px;
  min-width: 0;
  flex: 1 1 auto;
  padding: 0;
  border: 0;
  outline: 0;
  color: var(--fs-text);
  background: transparent;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.word-count-input span {
  margin-left: 4px;
  color: var(--fs-text-faint);
  font-size: 10px;
}

.slider-wrap {
  position: relative;
  width: 100%;
  padding: 6px 0 28px;
}

.slider-wrap.ticked {
  padding-bottom: 10px;
}

.slider-wrap input[type='range'] {
  width: 100%;
  height: 5px;
  margin: 0;
  border-radius: 99px;
  accent-color: var(--fs-accent-fill);
  cursor: pointer;
}

.slider-marks {
  position: absolute;
  right: 8px;
  bottom: 3px;
  left: 8px;
  height: 20px;
  color: var(--fs-text-faint);
  font-size: 10.5px;
}

.slider-marks span {
  position: absolute;
  transform: translateX(-50%);
  white-space: nowrap;
}

.slider-marks span:first-child {
  transform: translateX(-15%);
}

.slider-marks span:last-child {
  transform: translateX(-85%);
}

.slider-marks .recommended {
  color: var(--fs-text-faint);
}

.color-pair {
  flex-wrap: wrap;
  padding-top: 2px;
}

.color-box {
  width: 95px;
  height: 31px;
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  border-radius: 4px;
  background: var(--fs-swatch-bg);
  box-sizing: border-box;
}

.color-box input[type='color'] {
  width: 20px;
  height: 20px;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 3px;
  background: transparent;
  cursor: pointer;
}

.color-text {
  width: 58px;
  margin-left: 6px;
  border: 0;
  outline: 0;
  color: var(--fs-text);
  background: transparent;
  font: 11px/1 Consolas, monospace;
  text-transform: uppercase;
}

.inline-label {
  margin: 0 10px 0 7px;
  color: var(--fs-text-secondary);
  font-size: 12px;
}

.inline-checks {
  flex-wrap: wrap;
  padding-top: 5px;
  row-gap: 14px;
}

.check-line {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--fs-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.check-line input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.custom-check {
  position: relative;
  width: 15px;
  height: 15px;
  display: inline-grid;
  place-items: center;
  border: 1px solid var(--fs-check-border);
  border-radius: 3px;
  background: var(--fs-surface);
  box-sizing: border-box;
}

.check-line input:checked + .custom-check {
  border-color: var(--fs-accent-fill);
  background: var(--fs-accent-fill);
}

.check-line input:checked + .custom-check::after {
  content: '';
  width: 7px;
  height: 4px;
  border-bottom: 2px solid var(--fs-on-accent);
  border-left: 2px solid var(--fs-on-accent);
  transform: translateY(-1px) rotate(-45deg);
}

.text-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: 16px;
  color: var(--fs-text-secondary);
  font-size: 12px;
}

.switch-track {
  width: 29px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 99px;
  background: var(--fs-switch-off);
  box-sizing: border-box;
  transition: background 140ms ease;
}

.switch-track i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--fs-switch-knob);
  transition: transform 140ms ease, background 140ms ease;
}

.text-switch.on .switch-track {
  background: var(--fs-accent-fill);
}

.text-switch.on .switch-track i {
  background: var(--fs-on-accent);
  transform: translateX(13px);
}

.info-dot {
  width: 15px;
  height: 15px;
  display: inline-grid;
  place-items: center;
  margin-left: 1px;
  border-radius: 50%;
  color: var(--fs-on-accent);
  background: var(--fs-accent-fill);
  font: 700 10px/1 Georgia, serif;
}

.auto-control {
  gap: 12px;
}

.number-box {
  height: 34px;
  display: flex;
  align-items: center;
  border: 1px solid var(--fs-border);
  border-radius: 5px;
  background: var(--fs-surface);
  overflow: hidden;
}

.number-box input {
  width: 150px;
  height: 32px;
  padding: 0 12px;
  border: 0;
  outline: 0;
  color: var(--fs-text);
  background: transparent;
  font-size: 12px;
}

.number-box span {
  padding: 0 12px 0 4px;
  color: var(--fs-text-muted);
  font-size: 12px;
  white-space: nowrap;
}

.auto-start-btn {
  height: 34px;
  min-width: 55px;
  padding: 0 16px;
  border-radius: 4px;
  color: var(--fs-on-accent);
  background: var(--fs-accent-fill);
  font-size: 12px;
}

.auto-start-btn.running {
  background: var(--fs-danger);
}

.font-control select {
  width: 300px;
  height: 34px;
  padding: 0 30px 0 11px;
  border: 1px solid var(--fs-border);
  border-radius: 5px;
  outline: 0;
  color: var(--fs-text);
  background: var(--fs-surface);
  font-size: 12px;
}

.refresh-fonts {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--fs-accent);
  font-size: 11px;
}

.refresh-icon {
  font-size: 17px;
}

.link-btn {
  margin-left: 10px;
  color: var(--fs-accent);
  font-size: 11.5px;
}

.settings-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 23px 0 0 134px;
}

.primary-action,
.secondary-action {
  height: 34px;
  padding: 0 15px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 560;
}

.primary-action {
  color: var(--fs-on-accent);
  background: var(--fs-accent-fill);
}

.secondary-action {
  color: var(--fs-text-secondary);
  background: var(--fs-button);
}

.tip-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  padding: 14px 16px;
  border-radius: 3px;
  color: var(--fs-tip-text);
  background: var(--fs-tip-bg);
  font-size: 12px;
}

.tip-icon {
  width: 17px;
  height: 17px;
  display: inline-grid;
  place-items: center;
  flex: 0 0 17px;
  border-radius: 50%;
  color: var(--fs-on-accent);
  background: var(--fs-accent-fill);
  font: 700 11px/1 Georgia, serif;
}

.simple-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-left: 134px;
}

.setting-card {
  max-width: 520px;
  padding: 18px;
  border: 1px solid var(--fs-border-soft);
  border-radius: 9px;
  background: var(--fs-card);
}

.setting-card h2 {
  margin: 0 0 10px;
  font-size: 15px;
}

.setting-card p {
  margin: 0 0 14px;
  color: var(--fs-text-muted);
  font-size: 12px;
  line-height: 1.7;
}

.setting-card code {
  color: var(--fs-code);
  font: 11px/1.4 Consolas, monospace;
}

.sidebar-pages-card {
  max-width: 620px;
}

.sidebar-page-list {
  display: flex;
  flex-direction: column;
}

.sidebar-page-row {
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  border-top: 1px solid var(--fs-divider);
}

.sidebar-page-row > span {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.sidebar-page-row strong {
  color: var(--fs-text);
  font-size: 12px;
  font-weight: 600;
}

.sidebar-page-row small {
  margin-top: 2px;
  color: var(--fs-text-faint);
  font-size: 10px;
}

.sidebar-page-switch {
  position: relative;
  width: 38px;
  height: 21px;
  flex: 0 0 38px;
  padding: 3px;
  border-radius: 99px;
  background: var(--fs-switch-off);
  transition: background 140ms ease;
}

.sidebar-page-switch i {
  display: block;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: var(--fs-switch-knob);
  box-shadow: var(--fs-knob-shadow);
  transition: transform 150ms ease, background 150ms ease;
}

.sidebar-page-switch.on {
  background: var(--fs-accent-fill);
}

.sidebar-page-switch.on i {
  background: var(--fs-on-accent);
  transform: translateX(17px);
}

.shortcuts-panel {
  padding-left: 134px;
}

.shortcut-row {
  max-width: 520px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 14px;
  color: var(--fs-text-secondary);
  font-size: 12px;
}

.shortcut-row input {
  width: 220px;
  height: 33px;
  padding: 0 11px;
  border: 1px solid var(--fs-border);
  border-radius: 4px;
  outline: 0;
  color: var(--fs-text);
  background: var(--fs-surface);
  font-size: 12px;
}

.shortcut-row input:focus {
  border-color: var(--fs-accent);
  box-shadow: 0 0 0 2px var(--fs-accent-ring);
}

.shortcuts-panel .settings-actions {
  margin-left: 0;
}

.changelog-panel {
  gap: 14px;
}

.changelog-toolbar {
  max-width: 620px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.changelog-toolbar h2 {
  margin: 0 0 6px;
  font-size: 15px;
}

.changelog-toolbar p {
  margin: 0;
  color: var(--fs-text-muted);
  font-size: 12px;
  line-height: 1.6;
}

.changelog-toolbar .link-btn {
  margin-left: 0;
  flex-shrink: 0;
}

.changelog-state {
  max-width: 620px;
  color: var(--fs-text-muted);
  font-size: 12px;
}

.changelog-state p {
  margin: 0 0 10px;
}

.changelog-error {
  max-width: 620px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--fs-text-muted);
  font-size: 12px;
}

.changelog-error .link-btn {
  margin-left: 0;
}

.release-card {
  max-width: 620px;
}

.setting-card.release-card {
  max-width: 620px;
}

.release-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.setting-card .release-card-head h2 {
  margin: 0;
  font-size: 15px;
}

.setting-card .release-card-head p {
  margin: 2px 0 0;
  color: var(--fs-text-muted);
  font-size: 11.5px;
  line-height: 1.5;
}

.release-date {
  flex-shrink: 0;
  padding-top: 3px;
  color: var(--fs-text-faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.release-card-foot {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--fs-divider);
}

.release-card-foot a {
  color: var(--fs-accent);
  font-size: 11.5px;
  text-decoration: none;
}

.release-card-foot a:hover {
  text-decoration: underline;
}

.modal-mask {
  position: fixed;
  z-index: 900;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--fs-modal-mask);
  backdrop-filter: blur(3px);
}

.fish-modal {
  width: min(520px, 100%);
  padding: 20px;
  border: 1px solid var(--fs-modal-border);
  border-radius: 11px;
  background: var(--fs-modal-bg);
  box-shadow: var(--fs-modal-shadow);
}

.fish-modal header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 13px;
  font-size: 15px;
}

.fish-modal header button {
  color: var(--fs-text-muted);
  font-size: 20px;
}

.modal-highlight {
  margin: 0 0 11px;
  color: var(--fs-accent);
  font-size: 13px;
  text-align: center;
}

.fish-modal textarea {
  width: 100%;
  min-height: 150px;
  resize: vertical;
  padding: 10px;
  border: 1px solid var(--fs-border);
  border-radius: 5px;
  outline: 0;
  color: var(--fs-text);
  background: var(--fs-textarea);
  font: 11px/1.55 Consolas, monospace;
  box-sizing: border-box;
}

.fish-modal footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}

@media (max-width: 900px) {
  .settings-scroll {
    padding: 22px 16px 100px;
  }

  .settings-tabs {
    gap: 18px;
    overflow-x: auto;
  }

  .form-row {
    flex-direction: column;
  }

  .form-row > label {
    width: auto;
    flex-basis: auto;
    padding-bottom: 8px;
    text-align: left;
  }

  .control {
    margin-left: 0;
  }

  .control.wide {
    width: 100%;
  }

  .settings-actions,
  .simple-panel,
  .shortcuts-panel {
    margin-left: 0;
    padding-left: 0;
  }
}
</style>
