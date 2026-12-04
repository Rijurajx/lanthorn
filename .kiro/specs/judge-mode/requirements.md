# Requirements: Judge mode (Skeleton Key, the Stair, the Rite of Ascent)

> Written after implementation, from `docs/04-final-build-spec.md` sections 3.12 and 16 and `docs/decisions.md`. It records what was built so the feature can be maintained through Kiro's spec workflow.

## Introduction

Judges have a few minutes. They must be able to see every rank of the Archive, Wanderer to Keeper, without reading for hours, and without breaking the fiction or anyone's real progress.

## Requirements

### 1. Find the key
**User story:** As a judge, I want a discoverable way into judge mode, so that I can review every rank quickly.

1. WHEN the Threshold is shown THEN an iron Skeleton Key SHALL lie on the table and glint about every 20 seconds.
2. WHEN the key is activated by click, Enter or Space THEN the Stair panel SHALL open in place, with no separate route.
3. The Devpost description SHALL say where the key is.

### 2. The Stair
**User story:** As a judge, I want to switch rank instantly, so that I can compare what each rank opens.

1. WHEN a rank step is chosen THEN the Archive SHALL show that rank's lantern reach, script share and unlocks.
2. WHEN a step is chosen THEN the panel SHALL fold itself so the judge sees the Archive, not the panel.
3. The panel SHALL open by default only on the Threshold.

### 3. The Rite of Ascent
**User story:** As a judge, I want a guided climb, so that I can feel each rank-up as a visitor would.

1. WHEN the Rite starts THEN it SHALL step through the five ranks in about 2 minutes (15, 20, 25, 30, 30 seconds).
2. Each rank-up SHALL use the felt effect (sound dip, lantern widening, ink-settling strings, one Archive line), never a banner.
3. WHEN Escape is pressed during a Rite THEN the Rite SHALL stop.

### 4. Real progress is safe
**User story:** As a visitor, I want my real progress untouched by judge mode.

1. WHEN judge mode starts THEN real progress SHALL be set aside in `judge.saved`.
2. WHEN "Return the key" is chosen THEN real progress SHALL be restored exactly.
3. Judge state SHALL never be synced to an account.
4. Judge mode SHALL use only in-world language.
