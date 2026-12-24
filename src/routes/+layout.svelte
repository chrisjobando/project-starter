<script lang="ts">
  import '@chrisjobando/obando-ui/style.css';
  import '@chrisjobando/obando-ui/refined.css';
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import { page } from '$app/state';
  import { parallax } from '@chrisjobando/obando-ui/parallax';
  import { refinedHybrid } from '@chrisjobando/obando-ui/refined';
  import { BottomNav, TopNav } from '@chrisjobando/obando-ui/svelte';
  import { applyTheme, type Theme } from '../lib/theme';

  let { children }: { children: Snippet } = $props();
  let theme = $state<Theme>('system');

  const navLabel = 'Starter navigation';
  const items = [
    { label: 'Playground', href: '#playground' },
    { label: 'Quick start', href: '#quick-start' }
  ];
  const current = $derived(page.url.hash === '#quick-start' ? '#quick-start' : '#playground');

  onMount(() => {
    const initial = document.documentElement.dataset.theme;
    if (initial === 'light' || initial === 'dark') theme = initial;
  });

  function chooseTheme(value: string) {
    if (value !== 'light' && value !== 'dark' && value !== 'system') return;
    theme = value;
    applyTheme(value);
  }
</script>

<div class="ob-refined" use:refinedHybrid>
  <header>
    <div class="wrap">
      <strong>Obando UI <span>starter</span></strong>
      <div class="top-nav">
        <TopNav label={navLabel} {items} {current} />
      </div>
      <label>
        Theme
        <select
          class="ob-control"
          value={theme}
          onchange={(event) => chooseTheme(event.currentTarget.value)}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </div>
  </header>

  <div class="ob-depth">
    <div class="ob-dots" aria-hidden="true" use:parallax></div>
    <main class="wrap">
      {@render children()}
    </main>
  </div>

  <div class="bottom-nav">
    <BottomNav label={navLabel} {items} {current} />
  </div>
</div>

<style>
  .ob-refined {
    color-scheme: inherit;
    --ob-accent: light-dark(#c6adf7, #bca3ff);
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
  }

  .wrap {
    width: min(70rem, 100% - clamp(2rem, 8vw, 6rem));
    margin-inline: auto;
  }

  header {
    border-bottom: 1px solid var(--ob-line);
  }

  header .wrap,
  label {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }

  header .wrap {
    justify-content: space-between;
    flex-wrap: wrap;
    padding-block: 1rem;
  }

  .top-nav {
    display: none;
  }

  .bottom-nav {
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  @media (min-width: 600px) {
    .top-nav {
      display: block;
      width: clamp(12rem, 32vw, 18rem);
    }

    .bottom-nav {
      display: none;
    }
  }

  strong {
    font: 700 1.125rem/1.25 var(--ob-heading);
    letter-spacing: -0.025em;
  }

  span,
  label {
    font-weight: 500;
    color: var(--ob-muted);
  }

  label {
    font-size: 0.875rem;
  }

  select {
    width: auto;
  }

  main {
    padding-block: clamp(2rem, 5vw, 4rem) 5rem;
  }

  .ob-depth {
    flex-grow: 1;
  }
</style>
