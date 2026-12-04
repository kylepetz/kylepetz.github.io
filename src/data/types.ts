// `short` is the word on the coloured badge next to each feed item.
export const TYPE_LABELS: Record<string, { label: string; now: string; short: string }> = {
  reading: { label: 'Reading', now: 'Currently reading', short: 'READ' },
  watching: { label: 'Watching', now: 'Currently watching', short: 'WATCH' },
  tv: { label: 'TV & Movies', now: 'Currently bingeing', short: 'TV' },
  listening: { label: 'Listening', now: 'Currently listening to', short: 'LISTEN' },
  playing: { label: 'Playing', now: 'Currently playing', short: 'PLAY' },
  using: { label: 'Using', now: 'Currently using', short: 'USE' },
  thinking: { label: 'Thinking', now: 'Currently thinking about', short: 'THINK' },
};
