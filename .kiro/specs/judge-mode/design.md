# Design: Judge mode

> Written after implementation. Describes the shipped design.

## Overview

Judge mode is a temporary layer over the Archive's memory store. Entering it saves the real progress aside and replaces it with synthetic progress for the chosen rank. Leaving it restores the saved copy.

## Components

| Piece | Where | Role |
|---|---|---|
| Skeleton Key | `src/components/threshold/TableObjects.tsx` | Iron key on the Threshold table, glints about every 20 s, opens the Stair |
| StairPanel | `src/components/judge/StairPanel.tsx` | Rank steps, the Rite button, "Return the key" |
| RiteRunner | `src/components/judge/RiteRunner.tsx` | GSAP-timed climb through the ranks |
| Synthetic progress | `src/lib/ascent.ts` | Builds a progress object that reaches a given rank |
| Store | `src/store/archive.ts` | `judge.saved` holds real progress while the key is in use |
| SyncBridge | `src/components/providers/SyncBridge.tsx` | Skips syncing while judge mode is active |

## Data flow

```mermaid
sequenceDiagram
  participant J as Judge
  participant K as Skeleton Key
  participant S as Store
  participant R as RiteRunner
  J->>K: activate
  K->>S: save real progress to judge.saved
  J->>S: choose rank step
  S-->>J: Archive re-renders at that rank
  J->>R: begin the Rite
  R->>S: step ranks 15, 20, 25, 30, 30 s
  J->>S: Return the key
  S->>S: restore judge.saved, clear judge state
```

## Timings and numbers

All live in `src/config/archive.ts`. No magic numbers in components.

## Error handling

- Reloading during judge mode keeps `judge.saved` persisted, so "Return the key" still restores real progress.
- Escape only stops a running Rite. It does not exit judge mode, so a stray key press cannot lose state.

## Testing

Verified by hand: real progress unchanged after a full Rite and after switching ranks. Judge state never reaches the server.
