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
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.update-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 13px;
  border: 1px solid #2d323b;
  border-radius: 8px;
  background: #1b1e25;
}

.update-switch-row div {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.update-switch-row strong {
  color: #cbd2de;
  font-size: 12px;
  font-weight: 600;
}

.update-switch-row small {
  margin-top: 3px;
  color: #7f8897;
  font-size: 10px;
}

.update-switch {
  width: 38px;
  height: 21px;
  flex: 0 0 38px;
  padding: 3px;
  border-radius: 99px;
  background: #363b45;
}

.update-switch i {
  display: block;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #aeb5c1;
  transition: transform 150ms ease, background 150ms ease;
}

.update-switch.on {
  background: #258cff;
}

.update-switch.on i {
  background: #fff;
  transform: translateX(17px);
}

.update-status {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 13px;
  border: 1px solid #2d323b;
  border-radius: 8px;
  background: #171a20;
}

.update-status > span {
  color: #d4dae4;
  font-size: 12px;
  font-weight: 600;
}

.update-status > small {
  color: #858e9d;
  font-size: 10.5px;
  line-height: 1.6;
}

.update-status.available {
  border-color: rgba(37, 140, 255, 0.35);
  background: rgba(37, 140, 255, 0.07);
}

.update-status.error {
  border-color: rgba(217, 67, 67, 0.35);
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
  color: #bcc4d0;
  background: #292d35;
  font-size: 10.5px;
  font-weight: 560;
}

.update-btn:hover:not(:disabled) {
  color: #fff;
  background: #343944;
}

.update-btn.primary {
  color: #fff;
  background: #258cff;
}

.update-btn.danger {
  color: #fff;
  background: #d94343;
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
  background: #2c313b;
}

.update-progress-track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #258cff;
  transition: width 180ms ease;
}

.update-progress.failed .update-progress-track i {
  background: #d94343;
}

.update-progress small {
  display: block;
  margin-top: 5px;
  color: #8a93a2;
  font-size: 9.5px;
}
</style>
