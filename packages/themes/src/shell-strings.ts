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
  /** The small footer credit, a link to PortfolioForge's repo (site.credit). `{name}` is PortfolioForge, never translated. */
  builtWith: 'Built with {name}',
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
  /** The filter buttons over a gallery or projects: the group's name, and the button that shows every item. */
  filterBy: 'Show by category',
  allItems: 'All',
  viewAll: 'View all',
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
  openPageOf: 'Open the {title} page (opens in a new tab)',
  sending: 'Sending…',
  sent: 'Sent. Thank you.',
  sendFailed: 'Could not send the message.',
  writeByMail: 'Write by email instead',
  cv: 'Download CV',
  notFound: 'Page not found',
  /** A YouTube or Vimeo video before it plays: nothing loads from there until this is pressed. */
  playVideo: 'Play video: {title} (from {host})',
  transcript: 'Transcript'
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
  loadFailed: 'The game did not load. Try again.',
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
  setDive: 'Set, or dive while running',
  fullScreen: 'Full screen',
  leaveFullScreen: 'Leave full screen',
  buttons: 'Buttons',
  buttonsTitle: 'Touch buttons',
  buttonSize: 'Button size',
  buttonOpacity: 'Button opacity',
  raiseButtons: 'Raise buttons',
  resetButtons: 'Reset buttons',
  done: 'Done',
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
  /** Football, volleyball and cricket: the match settings, the pop-out's Close and the football key change. */
  match: {
    settings: 'Match settings',
    named: 'Match settings: {level}, {length}',
    difficulty: 'Difficulty',
    levels: ['Easy', 'Normal', 'Hard'],
    time: 'Match time',
    points: 'Points to win',
    overs: 'Overs',
    seconds: '{n} seconds',
    secondsLess: '{n} seconds less',
    secondsMore: '{n} seconds more',
    pointsLess: '{n} points less',
    pointsMore: '{n} points more',
    overLess: 'One over less',
    overMore: 'One over more',
    timeRange: '{min} s to {max} min',
    pointsRange: '{min} to {max} points',
    oversRange: '{min} to {max} overs · {wickets} wickets',
    over: '{n} over',
    oversN: '{n} overs',
    picked: '{level}, {length}.',
    close: 'Close',
    keys: 'Keys',
    reset: 'Reset',
    left: 'Left',
    right: 'Right',
    pressKey: 'Press a key',
    taken: '{key} is taken. Pick another key.',
    keysNote: 'Saved in this browser. Arrow keys always work.',
    keyName: '{action} key: {key}. Press to change.',
    needOff: 'Need {n} off {balls}',
    target: 'Target'
  },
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
      touch: 'Turn your phone sideways for a bigger pitch',
      venue: 'Pixel Arena / 1v1',
      rules: 'Normal · {time}'
    },
    volleyball: {
      label: 'Beach volleyball',
      tab: 'Volleyball',
      help: 'Run with the arrow keys or A and D, jump with Up or W, hit with Space (in a jump near the net it is a spike), set with Down or S, and dive with Down or S while running. On a phone, use the buttons. The first to 7 points wins.',
      keys: ['Move', 'Jump', 'Hit', 'Set'],
      touch: 'Turn your phone sideways for a bigger court',
      venue: 'Pixel Beach / 1v1',
      rules: 'First to {n}'
    },
    cricket: {
      label: 'Pixel cricket',
      tab: 'Cricket',
      help: 'Aim with A, W and D or the arrow keys (two together aim between), swing with Space as the ball reaches you, and hold S, Shift or Down while you swing to loft it. On a phone, use the buttons. Score the target before you lose 3 wickets or run out of balls.',
      keys: ['Aim', 'Swing', 'Loft'],
      touch: 'Aim with ◀ ▶, then Swing. Loft for a six.',
      venue: '{opponent} bowls / {overs} overs',
      rules: '{wickets} wickets'
    },
    runner: {
      label: 'Pixel runner',
      tab: 'Runner',
      help: 'Jump with Up or Space and slide with Down. On a phone, use Jump and Slide. Jump the bugs and error posts, slide under the drones and pick up the bytes. You have 3 hearts: run as far as you can.',
      keys: ['Jump', 'Slide'],
      touch: 'Tap Jump, hold Slide',
      venue: '$ run / Solo',
      rules: '{lives} hearts',
      slide: 'Slide',
      hit: 'Hit. Hearts left: {n}.',
      over: '{name} ran {n} m'
    },
    snake: {
      label: 'Byte snake',
      tab: 'Snake',
      help: 'Steer with the arrow keys or W, A, S and D. On a phone, use Turn left and Turn right. Eat bugs to grow. Every edge wraps around; only biting yourself ends the game. There is no timer.',
      keys: ['Steer'],
      touch: 'Tap Turn left or Turn right',
      venue: '$ snake / Solo',
      rules: 'Open edges · No timer',
      left: 'Turn left',
      right: 'Turn right',
      ate: 'Bugs eaten: {n}.',
      bit: 'The snake bit itself.',
      over: '{name} ate {n} bugs',
      overOne: '{name} ate 1 bug'
    },
    chase: {
      label: 'Poster chase',
      tab: 'Chase',
      help: 'Steer the stamp with the arrow keys or W, A, S and D. On a phone, use Turn left and Turn right. Eat every dot in the maze while three erasers chase you. A paint can makes the erasers run for a few seconds: then you can catch them. One row wraps from side to side. Being caught costs one of 3 lives.',
      keys: ['Steer'],
      touch: 'Tap Turn left or Turn right',
      venue: 'Poster maze / Solo',
      rules: '{lives} lives',
      left: 'Turn left',
      right: 'Turn right',
      can: 'Paint can. The erasers run.',
      caught: 'Eraser caught.',
      hit: 'Caught. {n} lives left.',
      clear: 'Board cleared. A new maze.',
      over: '{name} scored {n}'
    },
    fold: {
      label: 'Paper plane',
      tab: 'Plane',
      help: 'Tap Up, W or Space, tap the field, or press Flap to lift the plane. Release and tap again to flap again. Gravity pulls it down. Fly through the gaps between newspaper clippings and collect paper clips. Hitting a clipping, ceiling or floor costs one of 3 planes.',
      keys: ['Flap'],
      touch: 'Tap the field or Flap to gain lift',
      venue: 'Morning edition / Solo',
      rules: '{lives} planes',
      up: 'Flap',
      down: 'Dive',
      hit: 'Hit. Planes left: {n}.',
      over: '{name} passed {n} gaps',
      overOne: '{name} passed 1 gap'
    },
    anvil: {
      label: 'Name forge',
      tab: 'Forge',
      help: 'Sparks run along the bar. Strike with Space or a tap as a spark crosses the mark, to forge the lit letter of the name. A spark that gets past costs one of 3 lives. A strike with no spark near the mark cools the hammer for a moment.',
      keys: ['Strike'],
      touch: 'Tap as a spark crosses the mark',
      venue: 'The anvil / Solo',
      rules: '{lives} lives',
      strike: 'Strike',
      forged: '{letter} forged.',
      missed: 'Missed. {n} lives left.',
      cold: 'Hammer cold',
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
