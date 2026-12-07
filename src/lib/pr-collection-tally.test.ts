import { describe, expect, test } from "effect-bun-test"
import { person, pr, review } from "@/testing/pr-fixture"
import type { PR } from "@/types"
import { createPRCollection } from "./pr-collection"
import type { PRCollectionRepository, StageTally } from "./pr-collection"
import { STAGES } from "./pr-status"
import type { Perspective, Stage } from "./pr-status"

const seededRandom = (seed: number) => {
  let state = seed
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296
    return state / 4_294_967_296
  }
}

const REPOSITORIES = ["acme/tracker", "acme/widgets", "octo/site"]
const LOGINS = ["cevr", "monalisa", "hubot", "octocat"]
const VERDICTS = ["approved", "changes_requested", "commented"] as const
const DECISIONS = [null, "approved", "review_required", "changes_requested"] as const

function baseOf(below: number, chance: number) {
  if (below > 0 && chance < 0.5) return `branch-${below}`
  return "main"
}

function requestedOf(chance: number) {
  if (chance < 0.5) return [person("cevr")]
  return []
}

function pullRequests(seed: number): PR[] {
  const next = seededRandom(seed)
  const pick = <T>(values: readonly T[]): T => values[Math.floor(next() * values.length)] as T
  const size = Math.floor(next() * 40)
  return Array.from({ length: size }, (_, index) => {
    const id = index + 1
    const repository = pick(REPOSITORIES)
    const below = Math.floor(next() * id)
    return pr({
      id,
      repository,
      author: person(pick(LOGINS)),
      draft: next() < 0.2,
      decision: pick(DECISIONS),
      headRef: `branch-${id}`,
      baseRef: baseOf(below, next()),
      reviews: Array.from({ length: Math.floor(next() * 3) }, () =>
        review(pick(LOGINS), pick(VERDICTS), "2026-07-16T10:00:00.000Z"),
      ),
      requestedReviewers: requestedOf(next()),
      updatedAt: `2026-07-16T${String(Math.floor(next() * 24)).padStart(2, "0")}:00:00.000Z`,
    })
  })
}

const asRecord = (tally: StageTally) =>
  Object.fromEntries(tally.map((mark) => [mark.stage, mark.count]))

function partsOf(repository: PRCollectionRepository): Partial<Record<Stage, number>> {
  const sum: Partial<Record<Stage, number>> = {}
  const add = (stage: Stage, count: number) => {
    sum[stage] = (sum[stage] ?? 0) + count
  }
  for (const stack of repository.stacks) for (const mark of stack.tally) add(mark.stage, mark.count)
  for (const section of repository.sections) add(section.stage, section.items.length)
  return sum
}

const SEEDS = Array.from({ length: 200 }, (_, index) => index + 1)
const PERSPECTIVES: readonly Perspective[] = ["authored", "reviewing"]

describe("a repository's stage tally", () => {
  test("equals the sum of its stacks' tallies and its loose pull requests per stage", () => {
    for (const perspective of PERSPECTIVES) {
      for (const seed of SEEDS) {
        const collection = createPRCollection(
          pullRequests(seed),
          {},
          { perspective, viewer: "cevr" },
        )
        for (const repository of collection.repositories) {
          expect(asRecord(repository.tally)).toEqual(partsOf(repository))
        }
      }
    }
  })

  test("puts every pull request in exactly one stage, in the perspective's order", () => {
    for (const perspective of PERSPECTIVES) {
      for (const seed of SEEDS) {
        const input = pullRequests(seed)
        const collection = createPRCollection(input, {}, { perspective, viewer: "cevr" })
        let total = 0
        for (const repository of collection.repositories) {
          const stages = repository.tally.map((mark) => mark.stage)
          expect(stages).toEqual(STAGES[perspective].filter((stage) => stages.includes(stage)))
          expect(repository.tally.every((mark) => mark.count > 0)).toBe(true)
          const counted = repository.tally.reduce((sum, mark) => sum + mark.count, 0)
          expect(counted).toBe(repository.count)
          total += counted
        }
        expect(total).toBe(input.length)
      }
    }
  })

  test("counts a draft as a draft, as a stack's heading does", () => {
    const input = [
      pr({ id: 1, baseRef: "main", headRef: "a", decision: "approved" }),
      pr({ id: 2, baseRef: "a", headRef: "b", draft: true, decision: "approved" }),
      pr({ id: 3, draft: true }),
      pr({ id: 4, reviews: [review("monalisa", "changes_requested", "2026-07-16T10:00:00.000Z")] }),
      pr({ id: 5 }),
    ]

    const collection = createPRCollection(input, {}, { perspective: "authored", viewer: "cevr" })

    expect(collection.repositories[0]?.tally).toEqual([
      { stage: "changes-requested", count: 1 },
      { stage: "approved", count: 1 },
      { stage: "awaiting-review", count: 1 },
      { stage: "draft", count: 2 },
    ])
  })
})
