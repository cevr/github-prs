import type { Component } from "solid-js"
import type { Perspective, Stage } from "@/lib/pr-status"
import type { ReviewVerdict } from "@/types"
import {
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CommentIcon,
  DraftIcon,
  EyeIcon,
  FileDiffIcon,
} from "./icons"
import type { IconProps } from "./icons"

export type Tone = "severe" | "success" | "done" | "accent" | "muted" | "subtle"

export const TONE_TEXT: Readonly<Record<Tone, string>> = {
  severe: "text-severe",
  success: "text-success",
  done: "text-done",
  accent: "text-accent",
  muted: "text-fg-muted",
  subtle: "text-fg-subtle",
}

export interface StagePresentation {
  readonly title: string
  /** What a count of pull requests at this Stage reads as, singular then plural: "1 draft". */
  readonly noun: readonly [one: string, many: string]
  readonly tone: Tone
  readonly Icon: Component<IconProps>
}

export const STAGE: Readonly<Record<Stage, StagePresentation>> = {
  "changes-requested": {
    title: "Changes requested",
    noun: ["changes requested", "changes requested"],
    tone: "severe",
    Icon: FileDiffIcon,
  },
  approved: {
    title: "Approved",
    noun: ["approved", "approved"],
    tone: "success",
    Icon: CheckCircleIcon,
  },
  reviewed: { title: "Reviewed", noun: ["reviewed", "reviewed"], tone: "done", Icon: CommentIcon },
  "awaiting-review": {
    title: "Awaiting review",
    noun: ["awaiting review", "awaiting review"],
    tone: "muted",
    Icon: ClockIcon,
  },
  draft: { title: "Drafts", noun: ["draft", "drafts"], tone: "subtle", Icon: DraftIcon },
  "review-requested": {
    title: "Needs your review",
    noun: ["needs your review", "need your review"],
    tone: "accent",
    Icon: EyeIcon,
  },
  "reviewed-by-you": {
    title: "Reviewed by you",
    noun: ["reviewed by you", "reviewed by you"],
    tone: "muted",
    Icon: CheckIcon,
  },
}

/** A Stage's count as words: "10 approved", "1 draft". */
export function stageCountLabel(stage: Stage, count: number): string {
  const [one, many] = STAGE[stage].noun
  if (count === 1) return `1 ${one}`
  return `${count} ${many}`
}

export const VERDICT: Readonly<
  Record<ReviewVerdict, { readonly label: string; readonly tone: Tone }>
> = {
  approved: { label: "approved", tone: "success" },
  changes_requested: { label: "requested changes", tone: "severe" },
  commented: { label: "commented", tone: "done" },
}

export const PERSPECTIVE: Readonly<
  Record<
    Perspective,
    { readonly tab: string; readonly empty: string; readonly link: string; readonly href: string }
  >
> = {
  authored: {
    tab: "Created",
    empty: "No open pull requests.",
    link: "Your pull requests on GitHub",
    href: "https://github.com/pulls",
  },
  reviewing: {
    tab: "Review requests",
    empty: "No reviews waiting on you.",
    link: "Review requests on GitHub",
    href: "https://github.com/pulls/review-requested",
  },
}
