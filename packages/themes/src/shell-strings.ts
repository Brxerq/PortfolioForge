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
  toggleMode: 'Toggle color mode',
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
  previousPicture: 'Previous picture',
  nextPicture: 'Next picture',
  close: 'Close',
  showMore: 'Show more',
  showLess: 'Show less',
  /** Social kinds whose name is a word, not a brand. */
  socials: { website: 'Website', email: 'Email', phone: 'Phone', calendar: 'Book a call' }
};

export type ShellStrings = typeof SHELL_EN;
