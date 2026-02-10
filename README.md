# Table Widget

This workspace contains a reusable Table Widget built with Angular standalone components and a signals-based TableState store. The project focuses on architecture, state management, testability and accessibility rather than visual polish.

## What is included

- `TableWidgetComponent` — container/smart component wiring the pieces
- `FilterBarComponent` — search, status multi-select, and clear filters (expandable)
- `DataTableComponent` — table rendering, selection, pagination, sorting, column reordering
- `InlineEditComponent` — editable cell for the `name` column
- `NewActionsMenuComponent` — row/contextual actions applying to hovered or selected rows
- `TableState` — signals-based store (query state + UI state) and derived selectors

## Architecture choices

- Standalone components for easier reuse.
- Angular Signals for state: `TableState` exposes query, selection, UI state as signals and computed signals for filtered/paged rows.
- Separation of concerns: UI transient state (open dropdowns, hovered row, editing) vs query state (filters, sorting, pagination, column order).



The repository contains unit tests for the `TableState` store.

## Tests & Quality

- Unit tests were added for core store behaviors: filter state, search history, status filtering, column reorder, and inline editing save/cancel.
- Next steps: add component or e2e tests (Cypress or Playwright) for contextual actions, More Filters toggling, and custom date range filtering.



## Table Widget 

This workspace contains a Table Widget implementation located under `src/app/table-widget`.


The implementation uses Angular standalone components and a signals-based `TableState` service. See `src/app/table-widget/state` for the store and `src/app/table-widget` for components.


## Github

This file can be found on the master branch