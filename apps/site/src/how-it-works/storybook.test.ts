import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { SceneBuilder } from "./scenes-builder";
import { SceneArchitect, SceneMuse } from "./scenes-early";
import { SceneColdRead } from "./scenes-middle";
import { SceneRollout, SceneSentinel } from "./scenes-release";
import { SceneRetro } from "./scenes-retro";
import { SceneChecks, SceneReviewer } from "./scenes-review";
import { STORYBOOK_LABEL, STORYBOOK_PRODUCTS, STORYBOOK_SCENES, type StorybookSceneId } from "./storybook-data";

/** The en dash and the em dash, written by code point so this file carries neither. */
const LONG_DASHES = new RegExp(`[${String.fromCodePoint(0x2013, 0x2014)}]`);
const BANNED_JARGON = /\b(worktree|git|spinoff|className|origin\/main|npm|cargo|polling|repositories|self-hosted)\b/i;

const SCENES: Record<StorybookSceneId, () => ReactNode> = {
  explore: SceneMuse,
  shape: SceneArchitect,
  "cold-read": SceneColdRead,
  build: SceneBuilder,
  review: SceneReviewer,
  checks: SceneChecks,
  ship: SceneSentinel,
  rollout: SceneRollout,
  retro: SceneRetro,
};

/** The words a scene draws: the content of every SVG text element in its markup. */
const drawnWords = (id: StorybookSceneId): string[] =>
  [...renderToStaticMarkup(createElement("svg", null, createElement(SCENES[id]))).matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(
    (match) =>
      (match[1] ?? "")
        .replaceAll("&quot;", '"')
        .replaceAll("&#x27;", "'")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&amp;", "&"),
  );

const captionText = (caption: string | { text: string }): string => (typeof caption === "string" ? caption : caption.text);

describe("how-it-works storybook data", () => {
  test("covers all nine chapters in sequence with non-empty alt summaries", () => {
    expect(STORYBOOK_SCENES).toHaveLength(9);
    for (const [index, scene] of STORYBOOK_SCENES.entries()) {
      expect(scene.chapter, scene.id).toBe(index + 1);
      expect(scene.altSummary.length, `${scene.id} altSummary`).toBeGreaterThan(20);
    }
  });

  test("every product in the bar appears in at least one scene", () => {
    for (const product of STORYBOOK_PRODUCTS) {
      expect(STORYBOOK_SCENES.some((scene) => scene.products.includes(product.name)), product.name).toBe(true);
    }
  });

  test("keeps long dashes, banned names, and developer jargon out of every scene", () => {
    const texts = [STORYBOOK_LABEL].concat(
      STORYBOOK_SCENES.flatMap((scene) =>
        [scene.title, captionText(scene.caption), scene.altSummary].concat(scene.products, Object.values(scene.labels)),
      ),
    );
    for (const value of texts) {
      expect(value).not.toMatch(LONG_DASHES);
      expect(value).not.toMatch(/tesla|whatsapp/i);
      expect(value).not.toMatch(BANNED_JARGON);
    }
  });

  test("every word a scene draws comes from its labels, and every label is drawn", () => {
    for (const scene of STORYBOOK_SCENES) {
      const drawn = drawnWords(scene.id);
      const labels = Object.values(scene.labels);
      expect(drawn.length, scene.id).toBeGreaterThan(0);
      for (const word of drawn) expect(labels, `${scene.id} draws "${word}"`).toContain(word);
      for (const label of labels) expect(drawn, `${scene.id} label "${label}"`).toContain(label);
    }
  });
});
