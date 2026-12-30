<template>
  <div class="update-settings-panel">
    <div class="update-switch-row">
      <div>
        <strong>自动检查更新</strong>
        <small>{{ appStore.autoCheckUpdate ? '启动时检查 GitHub Releases，有新版时弹窗提示' : '启动时不自动检查版本' }}</small>
      </div>
      <button
        type="button"
        class="update-switch"
        :class="{ on: appStore.autoCheckUpdate }"
        role="switch"
        :aria-checked="appStore.autoCheckUpdate"
        aria-label="自动检查更新"
        @click="appStore.setAutoCheckUpdate(!appStore.autoCheckUpdate)"
      >
        <i></i>
      </button>
    </div>

    <div class="update-status" :class="{ error: appStore.versionUpdate?.error, available: appStore.versionUpdate?.updateAvailable }">
      <span>{{ title }}</span>
      <small>{{ message }}</small>
      <div
        v-if="showProgress"
        class="update-progress"
        :class="{ failed: appStore.desktopUpdateProgress?.stage === 'failed' }"
      >
        <div class="update-progress-track">
          <i :style="{ width: progressWidth }"></i>
        </div>
        <small>{{ progressMessage }}</small>
      </div>
    </div>

    <div v-if="releaseNotes" class="update-notes">
      <span class="update-notes-title">更新内容</span>
      <div class="update-notes-body">
        <ReleaseNotes :notes="releaseNotes" />
      </div>
    </div>

    <div class="update-actions">
      <button type="button" class="update-btn" :disabled="!appStore.versionUpdate?.releaseUrl" @click="openRelease">
        查看发行页
      </button>
      <button
        type="button"
        class="update-btn"
        :disabled="!appStore.hasVersionUpdateReminder || appStore.versionUpdateLoading"
        @click="appStore.dismissVersionUpdateReminder()"
      >
        本版本不再提醒
      </button>
      <button
        type="button"
        class="update-btn"
        :disabled="appStore.versionUpdateLoading"
        @click="check"
      >
        {{ appStore.versionUpdateLoading ? '检查中…' : '检查更新' }}
      </button>
      <button
        v-if="isDesktop"
        type="button"
        class="update-btn primary"
        :disabled="!appStore.versionUpdate?.updateAvailable || appStore.desktopUpdateLoading"
        @click="update"
      >
        {{ updateButtonLabel }}
      </button>
      <button
        v-if="appStore.desktopUpdateLoading"
        type="button"
        class="update-btn danger"
        @click="appStore.cancelDesktopUpdate()"
      >
        取消下载
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isTauriRuntime } from '../api/transport'
import { useAppStore } from '../stores/app'
import ReleaseNotes from './ReleaseNotes.vue'

const appStore = useAppStore()
const isDesktop = isTauriRuntime()

const title = computed(() => {
  const info = appStore.versionUpdate
  if (appStore.versionUpdateLoading && !info) return '正在检查新版本'
  if (!info) return '尚未检查版本'
  if (info.error && !info.latestVersion) return '版本检查失败'
  if (info.updateAvailable) return `发现新版本 ${info.latestVersion}`
  return `已是最新版本 ${info.currentVersion}`
})

const message = computed(() => {
  const info = appStore.versionUpdate
  if (appStore.versionUpdateLoading && !info) return '正在从 GitHub Releases 获取最新版本。'
  if (!info) return '点击“检查更新”查询 Eyelicy/fish-book-reader 的最新发布。'
  if (info.error && !info.latestVersion) return info.error
  if (info.updateAvailable) {
    return info.shouldRemind
      ? `当前 ${info.currentVersion}，最新 ${info.latestVersion}。可下载后自动安装并重启。`
      : `当前 ${info.currentVersion}，最新 ${info.latestVersion}，此版本已忽略提醒。`
  }
  if (info.error) return `当前 ${info.currentVersion}，上次检查失败：${info.error}`
  return `当前已是最新版本 ${info.currentVersion}。`
})

const showProgress = computed(() => (
  appStore.desktopUpdateLoading || appStore.desktopUpdateProgress?.stage === 'failed'
))
const releaseNotes = computed(() => appStore.versionUpdate?.releaseNotes?.trim() || '')
const progressWidth = computed(() => {
  if (appStore.desktopUpdateProgress?.stage === 'failed') return '100%'
  const percent = appStore.desktopUpdateProgress?.percent
  return percent == null ? '35%' : `${percent}%`
})
const progressMessage = computed(() => {
  const progress = appStore.desktopUpdateProgress
  if (!progress) return '正在准备更新'
  if (progress.stage === 'downloading' && progress.percent != null) {
    return `${progress.message} ${progress.percent}%`
  }
  return progress.message
})
const updateButtonLabel = computed(() => {
  const progress = appStore.desktopUpdateProgress
  if (!appStore.desktopUpdateLoading) return progress?.stage === 'failed' ? '重试更新' : '下载并更新'
  if (progress?.stage === 'downloading' && progress.percent != null) return `下载 ${progress.percent}%`
  if (progress?.stage === 'verifying') return '正在校验…'
  if (progress?.stage === 'ready') return '正在启动…'
  return '准备更新…'
})

function check() {
  void appStore.checkVersionUpdate(true)
}

function update() {
  void appStore.applyDesktopUpdate()
}

function openRelease() {
  const url = appStore.versionUpdate?.releaseUrl
  if (url) window.open(url, '_blank', 'noopener,noreferrer')
}
</script>

<style scoped>
.update-settings-panel {
  --update-accent-fill: #1677ff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

[data-theme='dark'] .update-settings-panel {
  --update-accent-fill: #258cff;
}

.update-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 13px;
  border: 1px solid var(--color-border-light);
  border-radius: 8px;
  background: var(--color-bg);
}

.update-switch-row div {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.update-switch-row strong {
  color: var(--color-text);
  font-size: 12px;
  font-weight: 600;
}

.update-switch-row small {
  margin-top: 3px;
  color: var(--color-text-tertiary);
  font-size: 10px;
}

.update-switch {
  width: 38px;
  height: 21px;
  flex: 0 0 38px;
  padding: 3px;
  border-radius: 99px;
  background: var(--color-border);
}

.update-switch i {
  display: block;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: var(--color-text-inverse);
  box-shadow: 0 1px 2px rgba(15, 30, 60, 0.24);
  transition: transform 150ms ease, background 150ms ease;
}

.update-switch.on {
  background: var(--update-accent-fill);
}

.update-switch.on i {
  background: var(--color-text-inverse);
  transform: translateX(17px);
}

.update-status {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 13px;
  border: 1px solid var(--color-border-light);
  border-radius: 8px;
  background: var(--color-bg);
}

.update-status > span {
  color: var(--color-text);
  font-size: 12px;
  font-weight: 600;
}

.update-status > small {
  color: var(--color-text-tertiary);
  font-size: 10.5px;
  line-height: 1.6;
}

.update-status.available {
  border-color: color-mix(in srgb, var(--update-accent-fill) 35%, transparent);
  background: color-mix(in srgb, var(--update-accent-fill) 7%, transparent);
}

.update-status.error {
  border-color: color-mix(in srgb, var(--color-danger) 35%, transparent);
}

.update-notes {
  overflow: hidden;
  border: 1px solid var(--color-border-light);
  border-radius: 8px;
  background: var(--color-bg);
}

.update-notes-title {
  display: block;
  padding: 10px 13px 0;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 600;
}

.update-notes-body {
  max-height: 220px;
  padding: 6px 13px 12px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.update-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.update-btn {
  min-height: 32px;
  padding: 0 12px;
  border-radius: 4px;
  color: var(--color-text-secondary);
  background: var(--color-bg-sunken);
  font-size: 10.5px;
  font-weight: 560;
}

.update-btn:hover:not(:disabled) {
  color: var(--color-text);
  background: var(--color-bg-hover);
}

.update-btn.primary {
  color: #fff;
  background: var(--update-accent-fill);
}

.update-btn.danger {
  color: #fff;
  background: var(--color-danger);
}

.update-btn:disabled {
  opacity: 0.38;
}

.update-progress {
  margin-top: 7px;
}

.update-progress-track {
  height: 5px;
  overflow: hidden;
  border-radius: 99px;
  background: var(--color-bg-sunken);
}

.update-progress-track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--update-accent-fill);
  transition: width 180ms ease;
}

.update-progress.failed .update-progress-track i {
  background: var(--color-danger);
}

.update-progress small {
  display: block;
  margin-top: 5px;
  color: var(--color-text-tertiary);
  font-size: 9.5px;
}
</style>
