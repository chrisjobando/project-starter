<script lang="ts">
  import { page } from '$app/state';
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
  let error = $state('');
  let confirmation = $state('');

  function closeOverlays() {
    drawer = false;
    creating = false;
  }

  function resize(width: number) {
    if (width >= 600) drawer = false;
  }

  function resetFilters() {
    query = '';
    group = 'All';
    favoritesOnly = false;
  }
  function createEntry(event: SubmitEvent) {
    event.preventDefault();
    const name = title.trim();
    if (!name || entries.some((item) => item.title.toLowerCase() === name.toLowerCase())) {
      error = name ? 'Choose a different name. This one is in use.' : 'Enter a name.';
      return;
    }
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
          run: () => {
            title = '';
            category = 'Design';
            summary = '';
            favorite = false;
            error = '';
            creating = true;
          }
        },
        {
          label: 'Restore examples',
          run: () => {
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
<Dialog title="New entry" bind:open={creating}>
  <form class="ob-stack" onsubmit={createEntry} novalidate>
    <TextField
      label="Name"
      name="name"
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
      options={groups.slice(1)}
      bind:value={category}
      required
    />
    <Textarea
      label="Summary"
      name="summary"
      bind:value={summary}
      rows={3}
      maxlength={320}
      hint="Optional, up to 320 characters."
    />
    <Checkbox label="Mark as favorite" name="favorite" bind:checked={favorite} />
    <Button type="submit">Create entry</Button>
  </form>
</Dialog>

{#snippet addEntry()}
  <p>
    In Playground, choose <strong>Actions → New entry</strong>. Give the entry a unique name, pick a
    category and select <strong>Create entry</strong>. Your new entry appears first.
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
  .summary {
    white-space: pre-wrap;
  }
  h2 {
    font-size: 1.4rem;
  }
</style>
