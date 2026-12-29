<template>
  <div class="tools-view">
    <div class="tools-scroll">
      <header class="tools-hero">
        <div>
          <span class="eyebrow">STEALTH READING KIT</span>
          <h1>摸鱼工具箱</h1>
          <p>把窗口藏得像工作软件，把阅读入口留在自己手里。这里的开关都接入真实桌面能力。</p>
        </div>
        <div class="hero-stamp">
          <span class="stamp-ring">摸</span>
          <div>
            <strong>低调模式</strong>
            <small>{{ appStore.bossKeyEnabled ? '老板键已待命' : '老板键尚未开启' }}</small>
          </div>
        </div>
      </header>

      <section class="tool-grid">
        <article class="tool-card mini-card">
          <div class="tool-card-head">
            <span class="tool-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="13" height="13" rx="2" /><path d="M8 8h13v13H8z" /></svg>
            </span>
            <span class="state-pill" :class="{ on: appStore.miniMode }">
              {{ appStore.miniMode ? '已开启' : '未开启' }}
            </span>
          </div>
          <h2>迷你阅读</h2>
          <p>缩成置顶小窗，只留下上一章、下一章和目录，放在屏幕角落也不抢工作区。</p>
          <div class="tool-card-foot">
            <span>置顶小窗 · 自动记忆尺寸</span>
            <button type="button" class="action-btn primary" :disabled="appStore.isWebMode || toolBusy" @click="toggleMiniMode">
              {{ appStore.miniMode ? '退出迷你模式' : '进入迷你模式' }}
            </button>
          </div>
        </article>

        <article class="tool-card boss-card">
          <div class="tool-card-head">
            <span class="tool-icon cyan">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 4 7v5c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7l-8-4Z" /><path d="m9 12 2 2 4-4" /></svg>
            </span>
            <button
              type="button"
              class="switch"
              :class="{ on: appStore.bossKeyEnabled }"
              :disabled="appStore.isWebMode || toolBusy"
              :aria-checked="appStore.bossKeyEnabled"
              aria-label="切换老板键"
              @click="toggleBossKey"
            >
              <span></span>
            </button>
          </div>
          <h2>老板键</h2>
          <p>在任意窗口按下快捷键，窗口立刻隐藏；再按一次，回到刚才摸到的那一页。</p>
          <div class="shortcut-display">
            <kbd v-for="part in shortcutParts(appStore.bossKeyShortcut)" :key="part">{{ part }}</kbd>
          </div>
          <div class="tool-card-foot">
            <span>{{ appStore.bossKeyEnabled ? '全局监听中' : '开启后才会全局监听' }}</span>
            <button type="button" class="action-btn" @click="openSettings">自定义快捷键</button>
          </div>
        </article>

        <article class="tool-card">
          <div class="tool-card-head">
            <span class="tool-icon violet">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h10M7 13h6" /></svg>
            </span>
            <span class="state-pill" :class="{ on: appStore.borderlessMode }">
              {{ appStore.borderlessMode ? '无边框' : '标准边框' }}
            </span>
          </div>
          <h2>窗口伪装</h2>
          <p>去掉显眼边框，配合主题、透明度和桌面背景，让窗口更像一块安静的工作面板。</p>
          <div class="tool-card-foot">
            <span>当前主题：{{ appStore.theme === 'dark' ? '深色' : '浅色' }}</span>
            <button
              type="button"
              class="action-btn"
              :disabled="appStore.isWebMode || toolBusy"
              @click="toggleBorderless"
            >
              {{ appStore.borderlessMode ? '恢复标准窗口' : '切换无边框' }}
            </button>
          </div>
        </article>

        <article class="tool-card">
          <div class="tool-card-head">
            <span class="tool-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5V5a2 2 0 0 1 2-2h3v18H6a2 2 0 0 1-2-1.5Z" /><path d="M9 5h4v16H9M15 4l3-.8 3.8 15.4-3.8.9Z" /></svg>
            </span>
            <span class="state-pill on">{{ enabledSources }} 个书源</span>
          </div>
          <h2>书源控制台</h2>
          <p>管理 Reader 书源、订阅远程规则、测试搜索与发现链路，全部操作都在本机完成。</p>
          <div class="tool-card-foot">
            <span>Legado JSON 规则兼容</span>
            <button type="button" class="action-btn" @click="openSources">打开书源管理</button>
          </div>
        </article>
      </section>

      <div class="tools-lower">
        <section class="panel shortcut-sheet">
          <header>
            <div>
              <span class="eyebrow">SHORTCUT SHEET</span>
              <h2>当前摸鱼快捷键</h2>
            </div>
            <button type="button" class="link-btn" @click="openSettings">修改</button>
          </header>
          <div class="shortcut-rows">
            <div>
              <span><i class="green"></i>老板键 · 隐藏 / 恢复窗口</span>
              <kbd v-for="part in shortcutParts(appStore.bossKeyShortcut)" :key="part">{{ part }}</kbd>
            </div>
            <div>
              <span><i class="blue"></i>标题栏 · 显示 / 隐藏</span>
              <kbd v-for="part in shortcutParts(appStore.titlebarShortcut)" :key="part">{{ part }}</kbd>
            </div>
            <div>
              <span><i class="violet"></i>无边框 · 切换窗口模式</span>
              <kbd v-for="part in shortcutParts(appStore.borderlessShortcut)" :key="part">{{ part }}</kbd>
            </div>
          </div>
        </section>

        <section class="panel etiquette-panel">
          <span class="eyebrow">FISH-BOOK MANIFESTO</span>
          <h2>摸鱼三原则</h2>
          <ol>
            <li><b>01</b><span><strong>先完成正事</strong><small>活干完了，摸鱼才安心。</small></span></li>
            <li><b>02</b><span><strong>窗口保持低调</strong><small>善用老板键、迷你模式和透明度。</small></span></li>
            <li><b>03</b><span><strong>支持正版内容</strong><small>书源与本地书籍请确保拥有合法使用权。</small></span></li>
          </ol>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { useSourceStore } from '../stores/source'

const appStore = useAppStore()
const sourceStore = useSourceStore()
const toolBusy = ref(false)

const enabledSources = computed(
  () => sourceStore.sources.filter((source) => source.enabled !== false).length,
)

function shortcutParts(shortcut: string) {
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)
  return shortcut
    .replace(/CommandOrControl/gi, isMac ? 'Command' : 'Ctrl')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)
}

function openSettings() {
  appStore.showSettingsDrawer = true
}

function openSources() {
  appStore.showSourceManager = true
}

async function toggleMiniMode() {
  if (toolBusy.value) return
  toolBusy.value = true
  try {
    await appStore.toggleMiniMode()
  } catch (error) {
    appStore.showToast((error as Error).message || '迷你模式切换失败', 'error')
  } finally {
    toolBusy.value = false
  }
}

async function toggleBossKey() {
  if (toolBusy.value) return
  toolBusy.value = true
  try {
    await appStore.setBossKeyEnabled(!appStore.bossKeyEnabled)
    appStore.showToast(appStore.bossKeyEnabled ? '老板键已开启' : '老板键已关闭', 'success')
  } catch (error) {
    appStore.showToast((error as Error).message || '老板键设置失败', 'error')
  } finally {
    toolBusy.value = false
  }
}

async function toggleBorderless() {
  if (toolBusy.value) return
  toolBusy.value = true
  try {
    await appStore.toggleBorderlessMode()
    appStore.showToast(appStore.borderlessMode ? '已进入无边框模式' : '已恢复标准窗口', 'success')
  } catch (error) {
    appStore.showToast((error as Error).message || '窗口模式切换失败', 'error')
  } finally {
    toolBusy.value = false
  }
}
</script>

<style scoped>
.tools-view {
  height: 100%;
  overflow: auto;
  background:
    radial-gradient(circle at 15% 0%, rgba(10, 157, 149, 0.08), transparent 25%),
    var(--color-bg);
}

.tools-scroll {
  width: min(1280px, 100%);
  margin: 0 auto;
  padding: 28px clamp(18px, 3.2vw, 42px) 48px;
  box-sizing: border-box;
}

.tools-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 24px;
}

.eyebrow {
  color: var(--color-primary);
  font-size: 9.5px;
  font-weight: 770;
  letter-spacing: 0.16em;
}

.tools-hero h1 {
  margin: 7px 0 9px;
  font-family: var(--font-display);
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 760;
  letter-spacing: -0.04em;
}

.tools-hero p {
  max-width: 620px;
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.75;
}

.hero-stamp {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 0 0 auto;
  padding: 11px 15px 11px 11px;
  border: 1px solid var(--color-border-light);
  border-radius: 16px;
  background: var(--color-bg-elevated);
}

.stamp-ring {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(145deg, #1e9bff, #0068ee);
  box-shadow: 0 6px 16px rgba(0, 108, 244, 0.25);
  font-size: 15px;
  font-weight: 730;
}

.hero-stamp div {
  display: flex;
  flex-direction: column;
}

.hero-stamp strong {
  font-size: 12px;
}

.hero-stamp small {
  margin-top: 2px;
  color: var(--color-text-tertiary);
  font-size: 9.5px;
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.tool-card {
  position: relative;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  padding: 21px;
  overflow: hidden;
  border: 1px solid var(--color-border-light);
  border-radius: 20px;
  background: var(--color-bg-elevated);
  box-shadow: 0 8px 24px rgba(19, 43, 77, 0.035);
}

.mini-card::after,
.boss-card::after {
  content: '';
  position: absolute;
  width: 180px;
  height: 180px;
  top: -95px;
  right: -75px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(22, 119, 255, 0.13), transparent 68%);
  pointer-events: none;
}

.boss-card::after {
  background: radial-gradient(circle, rgba(10, 157, 149, 0.14), transparent 68%);
}

.tool-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.tool-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 12px;
}

.tool-icon svg {
  width: 20px;
  height: 20px;
}

.tool-icon.blue { color: #1677ff; background: rgba(22, 119, 255, 0.11); }
.tool-icon.cyan { color: #0b9c94; background: rgba(11, 156, 148, 0.11); }
.tool-icon.violet { color: #7458e5; background: rgba(116, 88, 229, 0.11); }
.tool-icon.amber { color: #cf8517; background: rgba(207, 133, 23, 0.12); }

.state-pill {
  padding: 4px 8px;
  border-radius: 999px;
  color: var(--color-text-tertiary);
  background: var(--color-bg-sunken);
  font-size: 9.5px;
  font-weight: 630;
}

.state-pill.on {
  color: #0b8d68;
  background: rgba(21, 167, 119, 0.11);
}

.tool-card h2 {
  margin: 0 0 7px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 710;
  letter-spacing: -0.025em;
}

.tool-card > p {
  max-width: 520px;
  margin: 0 0 17px;
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.75;
}

.tool-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 15px;
  border-top: 1px solid var(--color-divider);
}

.tool-card-foot > span {
  color: var(--color-text-tertiary);
  font-size: 10px;
}

.action-btn {
  flex: 0 0 auto;
  padding: 8px 11px;
  border: 1px solid var(--color-border);
  border-radius: 9px;
  color: var(--color-text-secondary);
  background: var(--color-bg-elevated);
  font-size: 10.5px;
  font-weight: 630;
  transition: border-color var(--duration-fast), color var(--duration-fast), background var(--duration-fast);
}

.action-btn:hover:not(:disabled) {
  border-color: var(--color-primary-border);
  color: var(--color-primary);
  background: var(--color-primary-bg);
}

.action-btn.primary {
  border-color: transparent;
  color: #fff;
  background: linear-gradient(135deg, #229cff, #086cff);
  box-shadow: 0 6px 14px rgba(0, 107, 244, 0.2);
}

.action-btn:disabled {
  opacity: 0.45;
}

.switch {
  position: relative;
  width: 40px;
  height: 23px;
  padding: 3px;
  border-radius: 999px;
  background: var(--color-border);
  transition: background var(--duration-fast);
}

.switch span {
  display: block;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: transform var(--duration-normal) var(--ease-out);
}

.switch.on {
  background: #12a37b;
}

.switch.on span {
  transform: translateX(17px);
}

.shortcut-display {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: -3px;
  margin-bottom: 18px;
}

kbd {
  min-width: 27px;
  display: inline-grid;
  place-items: center;
  padding: 5px 8px;
  border: 1px solid var(--color-border);
  border-bottom-width: 2px;
  border-radius: 7px;
  color: var(--color-text-secondary);
  background: var(--color-bg-sunken);
  font: 650 10px/1.2 var(--font-body);
  box-sizing: border-box;
}

.tools-lower {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, 0.8fr);
  gap: 14px;
  margin-top: 14px;
}

.panel {
  padding: 21px;
  border: 1px solid var(--color-border-light);
  border-radius: 20px;
  background: var(--color-bg-elevated);
}

.panel header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 13px;
}

.panel h2 {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.link-btn {
  color: var(--color-primary);
  font-size: 10.5px;
  font-weight: 620;
}

.shortcut-rows {
  display: flex;
  flex-direction: column;
}

.shortcut-rows > div {
  min-height: 43px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-top: 1px solid var(--color-divider);
}

.shortcut-rows > div > span {
  flex: 1;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-secondary);
  font-size: 11px;
}

.shortcut-rows i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.shortcut-rows i.green { background: #1aad7d; }
.shortcut-rows i.blue { background: #1677ff; }
.shortcut-rows i.violet { background: #7458e5; }

.etiquette-panel ol {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 17px 0 0;
  padding: 0;
  list-style: none;
}

.etiquette-panel li {
  display: flex;
  align-items: center;
  gap: 11px;
}

.etiquette-panel li b {
  color: var(--color-primary);
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 750;
}

.etiquette-panel li span {
  display: flex;
  flex-direction: column;
}

.etiquette-panel li strong {
  font-size: 11px;
  font-weight: 660;
}

.etiquette-panel li small {
  margin-top: 1px;
  color: var(--color-text-tertiary);
  font-size: 9.5px;
}

@media (max-width: 900px) {
  .tools-hero {
    align-items: flex-start;
  }

  .hero-stamp {
    display: none;
  }

  .tools-lower {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .tools-scroll {
    padding: 18px 12px 108px;
  }

  .tool-grid {
    grid-template-columns: 1fr;
  }

  .tool-card {
    min-height: 215px;
    padding: 17px;
  }

  .tool-card-foot {
    align-items: flex-end;
  }
}
</style>
