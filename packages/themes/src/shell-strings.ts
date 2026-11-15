/**
 * The fixed text a theme's shell draws (nav, switches, command menu, dock, lightbox), in English. The engine
 * holds the other languages (`packages/engine/src/strings`) and passes the site's language as `ShellProps.strings`.
 * Plain strings only: they go to client components. `{theme}` is filled in where it is drawn.
 */
export const SHELL_EN = {
  skipToContent: 'Skip to content',
  home: 'Home',
  openMenu: 'Open Menu',
  sections: 'Sections',
  /**
   * The light/dark switch's name: where a press goes, so a screen reader hears the state. Each holds the word of
   * `dark` or `light` (Terminal shows that word, and a name must contain the visible text, WCAG 2.5.3).
   */
  toDark: 'Switch to dark mode',
  toLight: 'Switch to light mode',
  light: 'Light',
  dark: 'Dark',
  day: 'Day',
  night: 'Night',
  colours: 'Colours',
  themes: 'Themes',
  themesAndColours: 'Themes and colours',
  /** The terminal dock's command for a palette. */
  colorsUse: 'colors use {id}',
  openCommandMenu: 'Open command menu',
  closeCommandMenu: 'Close command menu',
  commandMenu: 'Command menu',
  search: 'Search…',
  searchPlaceholder: 'Search pages, sections, links…',
  noResults: 'No results found.',
  pages: 'Pages',
  onThisSite: 'On this site',
  social: 'Social',
  mode: 'Mode',
  navigate: 'Navigate',
  enterToSelect: 'Enter to select',
  switchTheme: '{theme}: switch to this theme',
  /** The name of the visitor's language menu. */
  language: 'Language',
  previousPicture: 'Previous picture',
  nextPicture: 'Next picture',
  close: 'Close',
  showMore: 'Show more',
  showLess: 'Show less',
  /** Social kinds whose name is a word, not a brand. */
  socials: { website: 'Website', email: 'Email', phone: 'Phone', calendar: 'Book a call' }
};

export type ShellStrings = typeof SHELL_EN;

/**
 * The fixed text the sections draw (screen reader names, small labels), in English. The engine holds the other
 * languages and passes them as `ctx.strings.section`. Plain strings only: they go to client components.
 */
export const SECTION_EN = {
  copyEmail: 'Copy email address',
  emailCopied: 'Email address copied',
  /** Read for the "@" between a line and its place in the overview. */
  at: 'at',
  graph: '{label} graph',
  less: 'Less',
  more: 'More',
  contribution: '{count} contribution on {date}',
  contributions: '{count} contributions on {date}',
  contributionsTotal: '{count} contributions, {from} – {to}.',
  source: 'Source:',
  newTab: ' (opens in a new tab)',
  places: '{count} places',
  placesOne: '{count} place',
  globe: 'Dotted globe. A pin marks each of my {count} client places. {home} is amber.',
  globeOne: 'Dotted globe. A pin marks my {count} client place. {home} is amber.',
  basedIn: 'Based in {home}. Pick a place to see the work there.',
  clientPlaces: 'Where my clients are',
  studyPeriod: 'Study period: ',
  present: 'Present',
  degree: 'Degree: ',
  certifications: 'Certifications',
  partTime: 'Part-time',
  current: 'Current',
  employmentPeriod: 'Employment Period',
  duration: 'Duration',
  years: '{n}y',
  months: '{n}m',
  openPicture: 'Open picture {n} of {count}',
  picture: 'Picture {n}',
  forClients: 'Websites for clients',
  openSite: 'Open site',
  openProject: 'Open {title} (opens in a new tab)',
  openShot: 'Open picture {n} of {count} of {title}',
  picturesOf: 'Pictures of {title}',
  pictureOf: 'Picture of {title}',
  price: 'Price: ',
  whoSaidIt: 'Who said it',
  name: 'Name',
  email: 'Email',
  message: 'Message',
  send: 'Send message',
  mailSubject: 'Portfolio: message from {name}',
  mailOpens: 'Your mail app opens with the note. Nothing opened?',
  tryAgain: 'Try again',
  writeTo: ', or write to {email}.',
  logo: '{company} logo',
  openPage: 'Open page',
  openPageOf: 'Open the {title} page (opens in a new tab)'
};

/**
 * The hero games' text in English (frame, scoreboard, buttons, what a screen reader hears). The engine holds the
 * other languages and passes them as `ctx.strings.game`. `games` is each game's own text by id.
 */
export const GAME_EN = {
  play: 'Play',
  pause: 'Pause',
  resume: 'Resume',
  playAgain: 'Play again',
  sound: 'Sound',
  best: ' · Best {n}',
  still: 'Motion is off, so this game does not run.',
  pick: 'Pick a game',
  playArea: '{game}, play area',
  paused: 'Paused. {score} {n}.',
  roundOver: 'Round over. {score} {n}.',
  score: 'Score',
  moves: 'Moves',
  timeLeft: 'Time left',
  runLeft: 'Run left',
  runRight: 'Run right',
  aimLeft: 'Aim left',
  aimRight: 'Aim right',
  jump: 'Jump',
  chip: 'Chip',
  kick: 'Kick',
  dive: 'Dive',
  set: 'Set',
  hit: 'Hit',
  loft: 'Loft',
  swing: 'Swing',
  goldenGoal: 'Golden goal',
  firstTo: 'First to {n}',
  ball: '{n} ball',
  balls: '{n} balls',
  need: 'Need {n}',
  youWin: 'You win',
  bowledOut: 'Bowled out',
  outOfBalls: 'Out of balls',
  innings: '{runs} for {wickets}, {balls} balls left, target {target}.',
  goal: 'Goal. {name} {score}, {other} {cpu}.',
  fullTime: 'Full time. {winner} wins, {score} to {cpu}.',
  point: 'Point. {name} {score}, {other} {cpu}.',
  matchOver: 'Match over. {winner} wins, {score} to {cpu}.',
  matchEnd: 'Match over.',
  /** What a cricket ball gave, said aloud (the canvas banner stays Latin). */
  cricket: {
    dot: 'Dot ball',
    run: '{n} run',
    runs: '{n} runs',
    four: 'FOUR',
    six: 'SIX',
    wide: 'Wide +1',
    caught: 'OUT - caught',
    bowled: 'OUT - bowled'
  },
  wins: '{winner} wins {score}–{cpu}',
  allPairs: 'All pairs in {n} moves',
  tile: 'Tile {n}, {what}',
  hidden: 'hidden',
  found: ', found',
  glyphs: {
    heart: 'heart',
    star: 'star',
    key: 'key',
    moon: 'moon',
    gem: 'gem',
    leaf: 'leaf',
    bolt: 'bolt',
    cup: 'cup'
  },
  games: {
    pairs: {
      label: 'Pixel pairs',
      tab: 'Pairs',
      help: 'Turn two tiles with Enter, Space or a tap. Find all eight pairs in as few moves as you can.',
      keys: ['Next tile', 'Turn'],
      touch: 'Tap two tiles to turn them',
      venue: 'Memory / Solo',
      rules: '8 pairs'
    },
    football: {
      label: 'Pixel football',
      tab: 'Football',
      help: 'Run with the arrow keys or A and D, jump with Up or W, kick with Space, chip with Down or S. On a phone, use the buttons. Score more goals than the computer before the clock runs out.',
      keys: ['Move', 'Jump', 'Kick', 'Chip'],
      touch: 'Hold ◀ ▶ to run, tap Jump, Chip or Kick',
      venue: 'Pixel Arena / 1v1',
      rules: 'Normal · {time}'
    },
    volleyball: {
      label: 'Beach volleyball',
      tab: 'Volleyball',
      help: 'Run with the arrow keys or A and D, jump with Up or W, hit with Space (in a jump near the net it is a spike), set with Down or S, and dive with Down or S while running. On a phone, use the buttons. The first to 7 points wins.',
      keys: ['Move', 'Jump', 'Hit', 'Set'],
      touch: 'Hold ◀ ▶ to run, tap Jump, Dive, Set or Hit',
      venue: 'Pixel Beach / 1v1',
      rules: 'First to {n}'
    },
    cricket: {
      label: 'Pixel cricket',
      tab: 'Cricket',
      help: 'Aim with A, W and D or the arrow keys (two together aim between), swing with Space as the ball reaches you, and hold S, Shift or Down while you swing to loft it. On a phone, use the buttons. Score the target before you lose 3 wickets or run out of balls.',
      keys: ['Aim', 'Swing', 'Loft'],
      touch: 'Tap ◀ ▶ to aim, tap Swing or Loft',
      venue: '{opponent} bowls / {overs} overs',
      rules: '{wickets} wickets'
    },
    runner: {
      label: 'Glyph runner',
      tab: 'Runner',
      help: 'Jump with Space or Up and duck with Down; Down in a jump lands you sooner. On a phone, tap the field to jump or use the buttons. Jump the # and | posts, duck under the = bars, and run as far as you can. Pick up the letters on the way to type the command at the prompt: each command typed scores 20.',
      keys: ['Jump', 'Duck'],
      touch: 'Tap to jump, hold Duck to duck',
      venue: '$ run / Solo',
      rules: 'One life',
      duck: 'Duck',
      over: 'Ran {n} m',
      typed: '{command} typed.'
    },
    stack: {
      label: 'Command packer',
      tab: 'Packer',
      help: 'Shell words slide in from the right along the lines. Move a word with Up and Down and push it home with Left or Space. On a phone, use the buttons. When the words on a line make a whole command, such as git then push, the line runs and clears. A line that cannot make one any more stays. The round ends when a new word has room on no line.',
      keys: ['Move', 'Push'],
      touch: 'Tap ▲ ▼ to move, or Push',
      venue: '$ pack / Solo',
      rules: 'A whole command clears its line',
      up: 'Move up',
      down: 'Move down',
      push: 'Push',
      cleared: '{command} ran. {n} in all.',
      over: '{n} commands run'
    },
    fold: {
      label: 'Paper fold',
      tab: 'Fold',
      help: 'Fold the ruled sheet until its two ink marks meet, in as few folds as you can. Pick an edge with the arrow keys and fold it with Enter or Space, or tap near an edge. Three sheets make a round.',
      keys: ['Pick an edge', 'Fold'],
      touch: 'Tap near an edge to fold it',
      venue: 'Ruled sheet / Solo',
      rules: '{sheets} sheets',
      edges: { left: 'Left edge', right: 'Right edge', top: 'Top edge', bottom: 'Bottom edge' },
      picked: '{edge} picked.',
      folded: '{edge} folded. {n} folds.',
      sheet: 'Sheet {n} of {total}, best {par} folds.',
      met: 'The marks meet.',
      over: 'All sheets in {n} folds'
    },
    blocks: {
      label: 'Poster blocks',
      tab: 'Blocks',
      help: 'Build the poster on the right to match the one on the left before the clock runs out. Move the slab with A and D or the arrow keys and drop it with Space. A slab that does not fit costs time. On a phone, use the buttons.',
      keys: ['Move', 'Drop'],
      touch: 'Tap ◀ ▶ to move, Drop to drop',
      venue: 'Poster / Solo',
      rules: 'Match in {time}',
      left: 'Move left',
      right: 'Move right',
      drop: 'Drop',
      wrong: 'Does not fit here: {n} seconds off.',
      done: 'Poster done with {n} s left',
      timeUp: 'Time up: {n} of {total} slabs'
    },
    anvil: {
      label: 'Name forge',
      tab: 'Forge',
      help: 'Sparks run along the bar. Strike with Space or a tap as a spark crosses the mark, to forge the lit letter of the name. A spark that gets past costs one of 3 lives.',
      keys: ['Strike'],
      touch: 'Tap as a spark crosses the mark',
      venue: 'The anvil / Solo',
      rules: '{lives} lives',
      strike: 'Strike',
      forged: '{letter} forged.',
      missed: 'Missed. {n} lives left.',
      done: 'Name forged, score {n}',
      lost: '{n} of {total} letters forged'
    }
  }
};

export type SectionStrings = typeof SECTION_EN;
export type GameStrings = typeof GAME_EN;

/** Fills `{name}` marks in a site string: fill('Picture {n}', { n: 2 }). An unknown mark stays. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
