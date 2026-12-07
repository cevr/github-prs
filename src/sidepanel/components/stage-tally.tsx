import { For } from "solid-js"
import { dynamic } from "@solidjs/web"
import type { StageTally as Tally } from "@/lib/pr-collection"
import type { Stage } from "@/lib/pr-status"
import { STAGE, stageCountLabel, TONE_TEXT } from "./stage"

export function StageIcon(props: { readonly stage: Stage; readonly class?: string }) {
  const look = () => STAGE[props.stage]
  const Icon = dynamic(() => look().Icon)
  return <Icon class={[props.class, TONE_TEXT[look().tone]]} />
}

function StageCount(props: { readonly stage: Stage; readonly count: number }) {
  const label = () => stageCountLabel(props.stage, props.count)
  return (
    <span title={label()} class="flex items-center gap-0.5 tabular-nums">
      <StageIcon stage={props.stage} class="size-3" />
      <span aria-hidden="true">{props.count}</span>
      <span class="sr-only">, {label()}</span>
    </span>
  )
}

/**
 * How many pull requests sit at each Stage: an icon and a number per Stage. Stack and repository
 * headings both show it; it sits inside their fold button, so it is phrasing content only.
 */
export function StageTally(props: { readonly tally: Tally; readonly class?: string }) {
  return (
    <span
      class={[
        "flex shrink-0 items-center gap-2 text-[11px] font-normal text-fg-muted",
        props.class,
      ]}
    >
      <For each={props.tally} keyed={(mark) => mark.stage}>
        {(mark) => <StageCount stage={mark().stage} count={mark().count} />}
      </For>
    </span>
  )
}
