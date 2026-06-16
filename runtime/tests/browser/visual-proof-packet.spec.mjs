// Baseline visual proof packet for public visual refactors (issue #16).
//
// Captures four repeatable states of the local runtime as screenshots so a
// contributor can attach before/after evidence to a visual PR:
//   1. boot              runtime + bridge ready, PBR layer up
//   2. cards             local WorkspaceMode starter cards rendered
//   3. foreground/orbit  both buckets present in the state mirror
//   4. interaction       a card action runs and the runtime stays healthy
//
// Screenshots are written to tests/browser/__proof__/ (gitignored, lightweight,
// not committed). Runs under `npm run proof:browser`. Stays fully inside the
// public local boundary: no hosted services, no private identifiers.

import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "__proof__");
const shot = (page, name) => page.screenshot({ path: path.join(outDir, name) });

async function bootRuntime(page) {
  await page.goto("/?sessionId=171717");
  await page.waitForFunction(() => Boolean(window.VALEN_RUNTIME && window.ValenWorkspace));
  await page.waitForFunction(() => document.body.classList.contains("runtime-pbr-ready"));
}

test("visual proof packet: boot, cards, foreground/orbit, interaction", async ({ page }) => {
  // 1. BOOT
  await bootRuntime(page);
  await shot(page, "01-boot.png");

  // 2. VISIBLE CARDS — seed local starter cards and enter WorkspaceMode
  const seeded = await page.evaluate(async () => {
    const sessionId = window.ValenWorkspace.getHookSessionId();
    await window.ValenWorkspace.createBusinessStarterCards({
      sessionId,
      source: "visual-proof",
      businessType: "studio",
      market: "local",
      goal: "Baseline visual proof packet"
    });
    window.VALEN_RUNTIME.setExperiencePhase("WorkspaceMode", "card10", "visual-proof");
    await window.VALEN_RUNTIME.refreshWorkspaceCards("visual-proof");
    return window.VALEN_RUNTIME.getRuntimeStateMirror();
  });
  expect(seeded.phaseId).toBe("WorkspaceMode");
  expect(seeded.cards.length).toBeGreaterThanOrEqual(3);
  await shot(page, "02-cards.png");

  // 3. FOREGROUND / ORBIT — both buckets are represented
  expect(seeded.cards.some((card) => card.bucket === "foreground")).toBe(true);
  expect(seeded.cards.some((card) => card.bucket === "orbit")).toBe(true);
  await shot(page, "03-foreground-orbit.png");

  // 4. CARD INTERACTION — run a real card action, then re-render
  const interaction = await page.evaluate(async () => {
    const marker = document.querySelector("#valen-runtime-state [data-valen-card-id]");
    const cardId = marker?.getAttribute("data-valen-card-id") || null;
    if (cardId && typeof window.ValenWorkspace.action === "function") {
      await window.ValenWorkspace.action(cardId, "keep", { source: "visual-proof" });
    }
    await window.VALEN_RUNTIME.refreshWorkspaceCards("visual-proof-interaction");
    return { cardId, mirror: window.VALEN_RUNTIME.getRuntimeStateMirror() };
  });
  expect(interaction.cardId).toBeTruthy();
  expect(interaction.mirror.phaseId).toBe("WorkspaceMode");
  expect(interaction.mirror.cards.length).toBeGreaterThanOrEqual(1);
  await shot(page, "04-interaction.png");
});
