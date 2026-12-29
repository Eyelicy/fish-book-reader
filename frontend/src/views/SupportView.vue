<template>
  <div class="support-view">
    <div class="support-scroll">
      <section class="support-hero">
        <div class="hero-mark"><FishLogo /></div>
        <span class="eyebrow">THANKS FOR BEING HERE</span>
        <h1>喜欢摸鱼，也别忘了<br />为好东西撑腰。</h1>
        <p>
          Fish-book 融合版站在两个开源项目的肩膀上。最直接的支持方式，是去原项目点一颗 Star、
          反馈一个真实问题，或把好用的书源规则分享给社区。
        </p>
      </section>

      <section class="thank-grid">
        <article class="thank-card fish">
          <div class="card-number">01</div>
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M3 12c3.5-5.2 9.4-6.5 14-3l4-2.7-1 5 2.6 1.2-3.1 2c.4 1.2.5 2.5.3 4-4.1 4.6-11.2 5.5-16.8-.5 2.2-.1 4-.7 5.6-2-1.9-.7-3.8-1.8-5.6-4Z" />
            </svg>
          </div>
          <span class="card-kicker">ORIGINAL THEME</span>
          <h2>Fish-book</h2>
          <p>感谢 Mofabo 创造轻松、低调的摸鱼阅读体验，让桌面阅读不只关乎效率。</p>
          <a href="https://github.com/3529/fish-book" target="_blank" rel="noopener noreferrer">
            <span>访问原作仓库</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </a>
        </article>

        <article class="thank-card reader">
          <div class="card-number">02</div>
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20M4 5.5V19a2 2 0 0 0 2 2h14M8 7h9M8 11h8M8 15h5" />
            </svg>
          </div>
          <span class="card-kicker">ONLINE SOURCE ENGINE</span>
          <h2>Reader</h2>
          <p>感谢 hadc188 与所有贡献者打造完整的 Legado 桌面实现，本项目的书源、搜索与阅读内核来自这里。</p>
          <a href="https://github.com/hadc188/reader" target="_blank" rel="noopener noreferrer">
            <span>访问 Reader 仓库</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </a>
        </article>

        <article class="thank-card legado">
          <div class="card-number">03</div>
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 19.5V5a2 2 0 0 1 2-2h3v18H6a2 2 0 0 1-2-1.5Z" />
              <path d="M9 5h4v16H9M15 4l3-.8 3.8 15.4-3.8.9Z" />
            </svg>
          </div>
          <span class="card-kicker">OPEN ECOSYSTEM</span>
          <h2>Legado</h2>
          <p>感谢阅读 3.0 与开源社区建立的规则生态，让书源导入、备份恢复和跨端数据互通成为可能。</p>
          <a href="https://github.com/gedoor/legado" target="_blank" rel="noopener noreferrer">
            <span>了解 Legado</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </a>
        </article>
      </section>

      <section class="support-bottom">
        <div class="principle-card">
          <span class="eyebrow">A SMALL REMINDER</span>
          <h2>不内置书源，也不提供盗版内容。</h2>
          <p>
            本应用只提供书源规则执行、内容解析与本地阅读工具。请导入自己拥有合法使用权的书源与书籍，
            并遵守所在地区法律及内容平台条款。
          </p>
        </div>
        <div class="privacy-card">
          <div>
            <span class="eyebrow">LOCAL FIRST</span>
            <h2>你的书架只属于你。</h2>
          </div>
          <ul>
            <li><i></i>无账号、无云端托管</li>
            <li><i></i>书架、进度与缓存保存在本机</li>
            <li><i></i>网络请求只访问你配置的来源</li>
          </ul>
        </div>
      </section>

      <footer class="support-footer">
        <span>Fish-book × Reader</span>
        <p>以 Fish-book 为主题，以 Reader 为在线书源内核。</p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import FishLogo from '../components/FishLogo.vue'
</script>

<style scoped>
.support-view {
  height: 100%;
  overflow: auto;
  background:
    radial-gradient(circle at 50% -5%, rgba(22, 119, 255, 0.13), transparent 31%),
    var(--color-bg);
}

.support-scroll {
  width: min(1160px, 100%);
  margin: 0 auto;
  padding: 44px clamp(18px, 3.4vw, 42px) 48px;
  box-sizing: border-box;
}

.support-hero {
  max-width: 760px;
  margin: 0 auto 38px;
  text-align: center;
}

.hero-mark {
  width: 58px;
  height: 58px;
  margin: 0 auto 18px;
}

.eyebrow {
  color: var(--color-primary);
  font-size: 9.5px;
  font-weight: 770;
  letter-spacing: 0.17em;
}

.support-hero h1 {
  margin: 12px 0 14px;
  font-family: var(--font-display);
  font-size: clamp(30px, 4vw, 47px);
  font-weight: 760;
  line-height: 1.2;
  letter-spacing: -0.05em;
}

.support-hero p {
  max-width: 650px;
  margin: 0 auto;
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.85;
}

.thank-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.thank-card {
  position: relative;
  min-height: 305px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 24px;
  border: 1px solid var(--color-border-light);
  border-radius: 22px;
  background: var(--color-bg-elevated);
  box-shadow: 0 10px 30px rgba(16, 42, 80, 0.045);
  box-sizing: border-box;
}

.thank-card::before {
  content: '';
  position: absolute;
  width: 210px;
  height: 210px;
  top: -120px;
  right: -90px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(22, 119, 255, 0.16), transparent 68%);
}

.thank-card.reader::before {
  background: radial-gradient(circle, rgba(15, 159, 146, 0.17), transparent 68%);
}

.thank-card.legado::before {
  background: radial-gradient(circle, rgba(117, 88, 229, 0.16), transparent 68%);
}

.card-number {
  position: absolute;
  top: 21px;
  right: 22px;
  color: var(--color-text-tertiary);
  font-family: var(--font-display);
  font-size: 11px;
  font-weight: 730;
  letter-spacing: 0.1em;
  opacity: 0.6;
}

.card-icon {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  margin-bottom: 28px;
  border-radius: 14px;
  color: #1677ff;
  background: rgba(22, 119, 255, 0.11);
}

.reader .card-icon {
  color: #0b9c94;
  background: rgba(11, 156, 148, 0.11);
}

.legado .card-icon {
  color: #7458e5;
  background: rgba(116, 88, 229, 0.11);
}

.card-icon svg {
  width: 23px;
  height: 23px;
}

.card-kicker {
  color: var(--color-text-tertiary);
  font-size: 8.5px;
  font-weight: 740;
  letter-spacing: 0.13em;
}

.thank-card h2 {
  margin: 6px 0 10px;
  font-family: var(--font-display);
  font-size: 23px;
  font-weight: 740;
  letter-spacing: -0.035em;
}

.thank-card p {
  margin: 0 0 22px;
  color: var(--color-text-secondary);
  font-size: 11.5px;
  line-height: 1.75;
}

.thank-card a {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: auto;
  padding-bottom: 3px;
  border-bottom: 1px solid var(--color-primary-border);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 650;
}

.thank-card a:hover {
  border-bottom-color: var(--color-primary);
}

.thank-card a svg {
  width: 14px;
  height: 14px;
}

.support-bottom {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 14px;
  margin-top: 14px;
}

.principle-card,
.privacy-card {
  padding: 25px;
  border: 1px solid var(--color-border-light);
  border-radius: 22px;
  background: var(--color-bg-elevated);
}

.principle-card h2,
.privacy-card h2 {
  margin: 7px 0 10px;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 710;
  letter-spacing: -0.03em;
}

.principle-card p {
  max-width: 650px;
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.8;
}

.privacy-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
}

.privacy-card ul {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.privacy-card li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-secondary);
  font-size: 10.5px;
  white-space: nowrap;
}

.privacy-card li i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #18a97a;
  box-shadow: 0 0 0 4px rgba(24, 169, 122, 0.1);
}

.support-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 27px 5px 0;
  color: var(--color-text-tertiary);
  font-size: 10px;
}

.support-footer span {
  color: var(--color-text-secondary);
  font-weight: 670;
}

.support-footer p {
  margin: 0;
}

@media (max-width: 920px) {
  .thank-grid {
    grid-template-columns: 1fr;
  }

  .thank-card {
    min-height: 250px;
  }

  .support-bottom {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .support-scroll {
    padding: 28px 12px 108px;
  }

  .privacy-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .support-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
