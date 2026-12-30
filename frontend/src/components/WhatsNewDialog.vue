<template>
  <Teleport to="body">
    <div class="whats-new-overlay" @click.self="close">
      <section
        class="whats-new-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="whats-new-title"
      >
        <header class="whats-new-head">
          <div class="whats-new-title-wrap">
            <span class="whats-new-eyebrow">WHAT'S NEW</span>
            <h2 id="whats-new-title">已更新到 {{ release.tagName }}</h2>
            <p v-if="subtitle" class="whats-new-subtitle">{{ subtitle }}</p>
          </div>
          <button
            type="button"
            class="whats-new-close"
            aria-label="关闭"
            title="关闭"
            @click="close"
          >
            ×
          </button>
        </header>
        <div class="whats-new-body">
          <ReleaseNotes
            :notes="release.notes"
            empty-text="本次更新内容请前往发行页查看。"
          />
        </div>
        <footer class="whats-new-actions">
          <a
            v-if="release.htmlUrl"
            class="wn-btn"
            :href="release.htmlUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            查看发行页
          </a>
          <button type="button" class="wn-btn primary" @click="close">开始使用</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import ReleaseNotes from './ReleaseNotes.vue'
import type { ReleaseHistoryItem } from '../types'
import { formatReleaseDate } from '../utils/releaseNotes'

const props = defineProps<{
  release: ReleaseHistoryItem
  previousVersion?: string | null
}>()

const emit = defineEmits<{
  close: []
}>()

const subtitle = computed(() => {
  const parts: string[] = []
  if (props.release.name && props.release.name !== props.release.tagName) {
    parts.push(props.release.name)
  }
  if (props.previousVersion) parts.push(`上次版本 ${props.previousVersion}`)
  const date = formatReleaseDate(props.release.publishedAt)
  if (date) parts.push(`发布于 ${date}`)
  return parts.join(' · ')
})

function close() {
  emit('close')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<style scoped>
.whats-new-overlay {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-modal) + 20);
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(10, 18, 32, 0.5);
  backdrop-filter: blur(4px);
}

.whats-new-dialog {
  width: min(560px, 100%);
  max-height: min(78vh, 720px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border-light);
  border-radius: 18px;
  background: var(--color-bg-elevated);
  box-shadow: var(--shadow-2xl);
}

.whats-new-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px 16px;
  border-bottom: 1px solid var(--color-divider);
}

.whats-new-title-wrap {
  min-width: 0;
}

.whats-new-eyebrow {
  display: block;
  margin-bottom: 6px;
  color: var(--color-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.whats-new-head h2 {
  margin: 0;
  color: var(--color-text);
  font-size: 19px;
  font-weight: 700;
  line-height: 1.3;
}

.whats-new-subtitle {
  margin: 6px 0 0;
  color: var(--color-text-tertiary);
  font-size: 11.5px;
  line-height: 1.5;
}

.whats-new-close {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--color-text-tertiary);
  font-size: 20px;
  line-height: 1;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.whats-new-close:hover {
  color: var(--color-text);
  background: var(--color-bg-hover);
}

.whats-new-body {
  min-height: 0;
  overflow-y: auto;
  padding: 16px 22px;
  overscroll-behavior: contain;
}

.whats-new-body :deep(.release-notes) {
  font-size: 12.5px;
  gap: 6px;
}

.whats-new-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 22px;
  border-top: 1px solid var(--color-divider);
  background: color-mix(in srgb, var(--color-bg) 55%, var(--color-bg-elevated));
}

.wn-btn {
  min-height: 34px;
  display: inline-flex;
  align-items: center;
  padding: 0 15px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text-secondary);
  font-size: 12.5px;
  font-weight: 550;
  text-decoration: none;
  transition: background var(--duration-fast), border-color var(--duration-fast);
}

.wn-btn:hover {
  border-color: var(--color-primary);
  background: var(--color-bg-hover);
}

.wn-btn.primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.wn-btn.primary:hover {
  background: var(--color-primary-dark);
}
</style>
