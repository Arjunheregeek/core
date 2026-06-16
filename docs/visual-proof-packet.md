# Visual Proof Packet

A repeatable browser proof path for visual refactors in the public local
playground. Use it to capture before/after evidence for any change that touches
the renderer, card panels, motion, camera, or input.

## What it covers

The packet captures four states of the local runtime:

1. **boot** — runtime and workspace bridge ready, PBR layer up
2. **cards** — local WorkspaceMode starter cards rendered
3. **foreground / orbit** — both buckets present in the runtime state mirror
4. **interaction** — a card action runs and the runtime stays healthy

## How to run it

One-time per machine (downloads the Chromium that Playwright needs):

```bash
npm run setup:browser
```

Then, from the repo root:

```bash
npm run proof:browser
```

That builds the runtime and runs every spec in `runtime/tests/browser`,
including the packet spec at
`runtime/tests/browser/visual-proof-packet.spec.mjs`. Screenshots are written
to `runtime/tests/browser/__proof__/`:

```text
01-boot.png
02-cards.png
03-foreground-orbit.png
04-interaction.png
```

That folder is gitignored, the images are local proof artifacts, not committed
source.

## What to attach to a visual PR

For any visual refactor, run the packet **before and after** your change and
attach the four screenshots (or just the states your change affects) to the PR,
along with the command you ran:

```text
npm run proof:browser  -> passed
```

This gives reviewers visible evidence of the result, which is what
[CONTRIBUTING.md](../CONTRIBUTING.md) asks every PR to include.

## Public boundary

This proof runs entirely against the local runtime and local fixtures. It does
not use hosted services, private workspace identifiers, or any non-public
Valen Systems business logic. Keep it that way when extending it.
