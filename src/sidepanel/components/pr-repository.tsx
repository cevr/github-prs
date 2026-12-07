import type { ParentProps } from "solid-js"
import type { StageTally as Tally } from "@/lib/pr-collection"
import { FoldSection } from "./fold-section"
import { RepoIcon } from "./icons"
import { StageTally } from "./stage-tally"

interface PRRepositoryProps {
  readonly repository: string
  readonly count: number
  readonly tally: Tally
  readonly unseen: number
  readonly collapsed: boolean
  readonly onToggle: () => void
}

export function PRRepository(props: ParentProps<PRRepositoryProps>) {
  const owner = () => props.repository.split("/").slice(0, -1).join("/")
  const name = () => props.repository.split("/").at(-1) ?? props.repository

  return (
    <FoldSection.Root collapsed={props.collapsed} onToggle={props.onToggle}>
      <FoldSection.Heading>
        <RepoIcon class="size-3.5 shrink-0 text-fg-muted" />
        <span class="flex min-w-0 flex-1 items-center gap-1.5">
          <span title={props.repository} class="min-w-0 truncate">
            <span class="font-normal text-fg-muted">{owner()}/</span>
            {name()}
          </span>
          <span class="font-normal text-fg-subtle tabular-nums">{props.count}</span>
          <FoldSection.Unseen count={props.unseen} />
        </span>
        <StageTally tally={props.tally} />
      </FoldSection.Heading>
      <FoldSection.Body>
        <div class="pb-2">{props.children}</div>
      </FoldSection.Body>
    </FoldSection.Root>
  )
}
