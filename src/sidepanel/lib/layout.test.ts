// oxlint-disable-next-line effect/noNodeBuiltinImport -- the test reads the panel's own source files
import { readdirSync, readFileSync } from "node:fs"
// oxlint-disable-next-line effect/noNodeBuiltinImport -- joins paths to the panel's own source files
import { join } from "node:path"
import { Effect } from "effect"
import { describe, expect, it } from "effect-bun-test"
import { SCROLLER, SHELL } from "./layout"

const classes = (value: string) => value.split(/\s+/)
const SCROLLS = /\boverflow(-[xy])?-(auto|scroll)\b/
const PANEL = join(import.meta.dir, "..")

const panelSources = () =>
  readdirSync(PANEL, { recursive: true, encoding: "utf8" }).filter(
    (path) => /\.tsx?$/.test(path) && !path.endsWith(".test.ts"),
  )

describe("side panel layout", () => {
  it.effect("keeps the list the panel's one scroll container", () =>
    Effect.sync(() => {
      const scrolling = panelSources().filter((path) =>
        SCROLLS.test(readFileSync(join(PANEL, path), "utf8")),
      )

      expect(scrolling).toEqual([join("lib", "layout.ts")])
      expect(classes(SHELL).some((name) => SCROLLS.test(name))).toBe(false)
    }),
  )

  it.effect("holds everything positioned inside the list, so nothing stretches the page", () =>
    Effect.sync(() => {
      expect(classes(SCROLLER)).toEqual(
        expect.arrayContaining(["relative", "min-h-0", "flex-1", "overflow-y-auto"]),
      )
      expect(classes(SHELL)).toEqual(expect.arrayContaining(["flex", "flex-col", "h-screen"]))
    }),
  )
})
