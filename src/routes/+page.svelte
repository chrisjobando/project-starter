<script lang="ts">
  import { page } from '$app/state';
  import { onDestroy, tick } from 'svelte';
  import {
    Accordion,
    ActionMenu,
    Button,
    Checkbox,
    Dialog,
    Drawer,
    Notice,
    RadioGroup,
    Select,
    SelectableRow,
    Switch,
    Textarea,
    TextField
  } from '@chrisjobando/obando-ui/svelte';

  const groups = [
    { value: 'All', label: 'All categories' },
    { value: 'Design', label: 'Design' },
    { value: 'Engineering', label: 'Engineering' }
  ];
  const examples = [
    {
      title: 'Color and contrast',
      favorite: true,
      group: 'Design',
      summary:
        'Use lavender in light mode and violet in dark mode. Keep labels dark on both accent fills.'
    },
    {
      title: 'Responsive layouts',
      favorite: false,
      group: 'Design',
      summary:
        'Resize this page. Details move below the list, then into a drawer on narrow screens.'
    },
    {
      title: 'Keyboard navigation',
      favorite: false,
      group: 'Engineering',
      summary:
        'Tab through controls, press Space to select a row, and use Escape to close an overlay.'
    }
  ];

  const quickStart = $derived(page.url.hash === '#quick-start');
  let entries = $state([...examples]);
  let query = $state('');
  let group = $state('All');
  let favoritesOnly = $state(false);
  let selected = $state(examples[0].title);
  let results = $derived(
    entries.filter(
      (item) =>
        (group === 'All' || item.group === group) &&
        (!favoritesOnly || item.favorite) &&
        item.title.toLowerCase().includes(query.trim().toLowerCase())
    )
  );
  let current = $derived(results.find((item) => item.title === selected) ?? results[0]);
  let drawer = $state(false);
  let creating = $state(false);
  let title = $state('');
  let category = $state('Design');
  let summary = $state('');
  let favorite = $state(false);
  let simulateFailure = $state(false);
  let failed = $state(false);
  let attempt = $state<number>();
  const pending = $derived(attempt !== undefined);
  let interrupted = false;
  let error = $state('');
  let confirmation = $state('');

  onDestroy(() => clearTimeout(attempt));

  function openEntry() {
    if (!interrupted) {
      title = '';
      category = 'Design';
      summary = '';
      favorite = false;
      simulateFailure = false;
      failed = false;
    }
    interrupted = false;
    error = '';
    creating = true;
  }

  function setCreating(open: boolean) {
    if (!open && pending) {
      clearTimeout(attempt);
      attempt = undefined;
      interrupted = true;
    }
    creating = open;
  }

  function closeOverlays() {
    drawer = false;
    setCreating(false);
  }

  function resize(width: number) {
    if (width >= 600) drawer = false;
  }

  function resetFilters() {
    query = '';
    group = 'All';
    favoritesOnly = false;
  }

  async function createEntry(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    if (!creating || pending) return;

    const name = title.trim();
    if (!name || entries.some((item) => item.title.toLowerCase() === name.toLowerCase())) {
      error = name ? 'Choose a different name. This one is in use.' : 'Enter a name.';
      return;
    }
    if (!simulateFailure) {
      addEntryToList(name);
      return;
    }

    const form = event.currentTarget;
    const status = form.querySelector<HTMLElement>('[role="status"]');
    attempt = window.setTimeout(async () => {
      // Escape can close the native dialog before its close event reaches the binding.
      if (!form.closest('dialog')?.open) {
        setCreating(false);
        return;
      }
      attempt = undefined;
      if (failed) {
        addEntryToList(name);
        return;
      }
      failed = true;
      await tick();
      if (document.activeElement === status) {
        form.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
      }
    }, 1000);

    // Wait for the status to have text and a position in the scrollable dialog.
    await tick();
    if (document.activeElement === document.body || form.contains(document.activeElement)) {
      status?.focus();
    }
  }

  function addEntryToList(name: string) {
    entries = [
      {
        title: name,
        group: category,
        favorite,
        summary: summary.trim() || 'Created locally for this preview.'
      },
      ...entries
    ];
    resetFilters();
    selected = name;
    creating = false;
    confirmation = `Added ${name}.`;
  }
</script>

<svelte:head>
  <title>{quickStart ? 'Quick start' : 'Component playground'} | Obando UI</title>
  <meta name="description" content="Explore the local Obando UI component library." />
</svelte:head>

<svelte:window onhashchange={closeOverlays} />

{#snippet details()}
  {#if current}
    <div class="ob-stack detail">
      <small>{current.group}</small>
      <h2>{current.title}</h2>
      <p class="summary">{current.summary}</p>
    </div>
  {:else}
    <p>No entry selected.</p>
  {/if}
{/snippet}

<section
  id="playground"
  class="ob-layout"
  hidden={quickStart}
  bind:clientWidth={null, resize}
  aria-labelledby="title"
>
  <div class="intro ob-cluster">
    <h1 class="ob-title" id="title">Component playground</h1>
    <ActionMenu
      label="Actions"
      actions={[
        {
          label: 'New entry',
          run: openEntry
        },
        {
          label: 'Restore examples',
          run: () => {
            interrupted = false;
            entries = [...examples];
            selected = examples[0].title;
            resetFilters();
            confirmation = 'Examples restored.';
          }
        }
      ]}
    />
  </div>
  <p class="lead">Try the controls or resize the window. Changes last until you reload.</p>
  <div class="ob-split">
    <section class="ob-surface ob-stack" aria-label="Entries">
      <div class="tools">
        <TextField type="search" label="Search" placeholder="Search entries" bind:value={query} />
        <Select label="Category" options={groups} bind:value={group} />
      </div>
      <Switch label="Show favorites only" bind:checked={favoritesOnly} />
      {#if confirmation}<Notice kind="success">{confirmation}</Notice>{/if}
      {#each results as item (item.title)}
        <SelectableRow
          selected={current?.title === item.title}
          onclick={() => (selected = item.title)}
        >
          <span class="entry">{item.title}</span>
          <small>{item.group}{item.favorite ? ' · Favorite' : ''}</small>
        </SelectableRow>
      {:else}
        <Notice kind="empty">No matching entries.</Notice>
        <Button variant="secondary" onclick={resetFilters}>Clear filters</Button>
      {/each}
      {#if current}
        <div class="ob-drawer-trigger">
          <Button variant="secondary" onclick={() => (drawer = true)}>View details</Button>
        </div>
      {/if}
    </section>
    <aside class="ob-detail ob-surface" aria-label="Selected entry">{@render details()}</aside>
  </div>
</section>

<Drawer title="Entry details" bind:open={drawer}>
  {@render details()}
</Drawer>
<Dialog title="New entry" bind:open={() => creating, setCreating}>
  <form class="ob-stack" onsubmit={createEntry} novalidate>
    <TextField
      label="Name"
      name="name"
      disabled={pending}
      required
      maxlength={60}
      bind:value={title}
      {error}
      oninput={() => (error = '')}
      hint="Use a unique name, up to 60 characters."
    />
    <RadioGroup
      label="Entry category"
      name="category"
      disabled={pending}
      options={groups.slice(1)}
      bind:value={category}
      required
    />
    <Textarea
      label="Summary"
      name="summary"
      disabled={pending}
      bind:value={summary}
      rows={3}
      maxlength={320}
      hint="Optional, up to 320 characters."
    />
    <Checkbox label="Mark as favorite" name="favorite" bind:checked={favorite} disabled={pending} />
    <Checkbox
      label="Simulate a failed first attempt"
      bind:checked={simulateFailure}
      disabled={pending}
      onchange={() => (failed = false)}
    />
    <p role="status" tabindex="-1">
      {#if pending}
        {failed ? 'Retrying' : 'Creating entry'}. Close to cancel and keep your draft.
      {/if}
    </p>
    {#if failed && !pending}
      <Notice kind="error">The simulated attempt failed. Choose Retry to create your entry.</Notice>
    {/if}
    <Button type="submit" busy={pending}>
      {#if pending}
        {failed ? 'Retrying…' : 'Creating entry…'}
      {:else}
        {failed ? 'Retry' : 'Create entry'}
      {/if}
    </Button>
  </form>
</Dialog>

{#snippet addEntry()}
  <p>
    In Playground, choose <strong>Actions → New entry</strong>. Give the entry a unique name, pick a
    category and select <strong>Create entry</strong>. Your new entry appears first. To try error
    recovery, check <strong>Simulate a failed first attempt</strong> before creating the entry, then
    choose <strong>Retry</strong>.
  </p>
{/snippet}

{#snippet findEntry()}
  <p>
    Search by name, choose a category or turn on <strong>Show favorites only</strong>. Select a row
    to read its summary. On narrow screens, choose <strong>View details</strong> after selecting it.
  </p>
{/snippet}

{#snippet restoreExamples()}
  <p>
    Switching views keeps your entries and filters. Choose <strong
      >Actions → Restore examples</strong
    >
    or reload the page to discard your entries and reset the filters.
  </p>
{/snippet}

<section id="quick-start" hidden={!quickStart} aria-labelledby="guide-title">
  <h1 class="ob-title" id="guide-title">Quick start</h1>
  <p class="lead">Try these steps in Playground. Entries stay in this tab until you reload.</p>
  <div class="ob-surface">
    <Accordion
      open="add"
      items={[
        { id: 'add', label: 'Create an entry', content: addEntry },
        { id: 'find', label: 'Find and view an entry', content: findEntry },
        { id: 'restore', label: 'Restore the examples', content: restoreExamples }
      ]}
    />
  </div>
</section>

<style>
  #quick-start {
    max-width: 42rem;
  }
  .intro {
    justify-content: space-between;
  }
  .lead {
    margin: 12px 0 24px;
    color: var(--ob-muted);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ob-gap);
  }
  .tools :global(.ob-field) {
    flex: 1 1 12rem;
  }
  .entry,
  small {
    display: block;
  }
  small {
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--ob-muted);
    margin-top: 4px;
  }
  .detail {
    overflow-wrap: anywhere;
  }
  form {
    grid-template-columns: minmax(0, 1fr);
    overflow-wrap: anywhere;
  }
  [role='status'] {
    margin: 0;
  }
  [role='status']:empty {
    position: absolute;
  }
  .summary {
    white-space: pre-wrap;
  }
  h2 {
    font-size: 1.4rem;
  }
</style>
