/** The side panel's shell: a column exactly the panel's height, header and tabs above the list. */
export const SHELL = "flex h-screen flex-col bg-canvas text-fg"

/**
 * The panel's one scroll container, the list under the tabs. It is `relative` so it is the containing
 * block of everything positioned inside it (screen reader text, avatar images): without that they
 * hang off the page instead, stretch it past the panel and give it a second scroll bar.
 */
export const SCROLLER = "relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
