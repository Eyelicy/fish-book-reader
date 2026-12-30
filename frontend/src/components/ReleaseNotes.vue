<template>
  <div v-if="blocks.length" class="release-notes">
    <template v-for="(block, index) in blocks" :key="index">
      <h3
        v-if="block.type === 'heading'"
        class="rn-heading"
        :class="`rn-heading--${block.level || 1}`"
      >
        {{ block.text }}
      </h3>
      <p v-else-if="block.type === 'bullet'" class="rn-bullet">
        <span class="rn-bullet-dot" aria-hidden="true">•</span>
        <span>{{ block.text }}</span>
      </p>
      <p v-else class="rn-paragraph">{{ block.text }}</p>
    </template>
  </div>
  <p v-else class="release-notes-empty">{{ emptyText }}</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { parseReleaseNotes } from '../utils/releaseNotes'

const props = withDefaults(defineProps<{
  notes: string
  emptyText?: string
}>(), {
  emptyText: '本次发布没有填写更新说明。',
})

const blocks = computed(() => parseReleaseNotes(props.notes || ''))
</script>

<style scoped>
.release-notes {
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.7;
}

.rn-heading {
  margin: 7px 0 1px;
  color: var(--color-text);
  font-size: 12.5px;
  font-weight: 650;
}

.rn-heading:first-child {
  margin-top: 0;
}

.rn-heading--1 {
  font-size: 13.5px;
}

.rn-bullet {
  display: flex;
  gap: 6px;
  margin: 0;
}

.rn-bullet-dot {
  flex: 0 0 auto;
  color: var(--color-primary);
}

.rn-paragraph {
  margin: 0;
}

.release-notes-empty {
  margin: 0;
  color: var(--color-text-tertiary);
  font-size: 12px;
}
</style>
