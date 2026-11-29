import { z } from 'zod';
import { PortfolioConfig, SCHEMA_VERSION } from './config';

export type Issue = { path: string; message: string };
export type ParseResult = { ok: true; config: PortfolioConfig } | { ok: false; issues: Issue[] };

type Section = { kind?: unknown; content?: { game?: unknown } };
/** v8 removes the 'sparks' and 'orbit' hero games: a hero that picked one gets 'pairs'. */
function dropOldGames(raw: object): object {
  const sections = (raw as { sections?: unknown }).sections;
  if (!Array.isArray(sections)) return raw;
  const swap = (s: Section) =>
    s?.kind === 'hero' && (s.content?.game === 'sparks' || s.content?.game === 'orbit')
      ? { ...s, content: { ...(s.content as object), game: 'pairs' } }
      : s;
  return { ...raw, sections: (sections as Section[]).map(swap) };
}

/**
 * Gives a removed game's id to the game that took its place, in each hero's `game` and `games`; then twice the same
 * game is one. v17 replaces 'stack' with 'snake', v32 'blocks' with 'chase'.
 */
function renameGame(raw: object, from: string, to: string): object {
  const sections = (raw as { sections?: unknown }).sections;
  if (!Array.isArray(sections)) return raw;
  const rename = (id: unknown) => (id === from ? to : id);
  const swap = (s: Section & { content?: { games?: unknown } }) => {
    if (s?.kind !== 'hero' || !s.content || typeof s.content !== 'object') return s;
    const content = { ...s.content };
    if ('game' in content) content.game = rename(content.game);
    if (Array.isArray(content.games)) content.games = [...new Set(content.games.map(rename))];
    return { ...s, content };
  };
  return { ...raw, sections: (sections as Section[]).map(swap) };
}

/**
 * Before v19 only two themes drew decor.texture, in their shells: Terminal its scan lines (scanlines only) and Paper
 * its grain (any texture). Since v19 every theme draws every texture, so a texture a page did not draw (one left
 * from a theme switch, such as Terminal's scan lines on Classic) goes to none, and Paper's noise or scan lines,
 * which drew as its grain, become grain. The page keeps its old look.
 */
function keepOldTexture(raw: object): object {
  const { look, decor } = raw as { look?: { theme?: unknown }; decor?: { texture?: { variant?: unknown } } };
  const texture = decor?.texture;
  const variant = texture?.variant;
  if (!texture || typeof variant !== 'string' || variant === 'none') return raw;
  const theme = look?.theme ?? 'classic';
  const drew = theme === 'paper' ? 'grain' : theme === 'terminal' && variant === 'scanlines' ? variant : 'none';
  if (drew === variant) return raw;
  return { ...raw, decor: { ...decor, texture: { ...texture, variant: drew } } };
}

/** Upgrades an older config to the current version. Add one step per version bump. */
export function migrate(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (version === SCHEMA_VERSION) return raw;
  // v8 removes two games, so an older file needs this step first.
  const older = typeof version === 'number' && version < 8 ? dropOldGames(raw) : raw;
  // v17 renames a game, so an older file needs this step too.
  const renamed = typeof version === 'number' && version < 17 ? renameGame(older, 'stack', 'snake') : older;
  // v19 draws decor.texture in every theme, so an older file keeps the texture it drew (keepOldTexture above).
  const kept = typeof version === 'number' && version < 19 ? keepOldTexture(renamed) : renamed;
  // v32 renames a game too.
  const file = typeof version === 'number' && version < 32 ? renameGame(kept, 'blocks', 'chase') : kept;
  // Apart from that, every version only adds things, so an older file is a valid current file once its number is
  // raised. A version that renames or removes something needs its own step here, before this line.
  // v2 only adds choices (social kinds, overview icons) and the optional site.logo.
  // v3 only adds the optional look.style block, the gallery section kind, the 'trail' pointer and the optional
  // projects gallery. Writing, services, stats and certificates were already kinds.
  // v4 only adds the optional hero game (hero content `game`, one of GAME_IDS).
  // v5 only adds the 'football' game to GAME_IDS.
  // v6 only adds the 'volleyball' game to GAME_IDS.
  // v7 only adds the 'cricket' game to GAME_IDS.
  // v8 removes the 'sparks' and 'orbit' games (dropOldGames above).
  // v9 only adds the optional look.colors block (look.colors.canvas).
  // v10 only adds look.colors.avatarRing, button, tag and title.
  // v11 only adds the optional look.visitorThemes list (themes a visitor may switch to).
  // v12 only adds the optional hero content `games` (up to 4 game ids, shown as tabs).
  // v13 only adds the optional look.style.modeSwitch (how the light and dark switch reveals the new mode).
  // v14 only adds the optional translations list (more languages of the site, each its own page).
  // v15 only adds look.themeOptions (each theme's own choices).
  // v16 only adds the themed games 'runner', 'stack', 'fold', 'blocks' and 'anvil' to GAME_IDS.
  // v17 replaces the 'stack' game with 'snake' (renameGame above); 'runner', 'fold' and 'blocks' keep their ids with new games.
  // v18 only adds the optional hero `scene`: a still picture in place of the saved games.
  // v19 only adds the optional contact `form` (an https action address), the optional site.cv (a PDF upload) and the optional chrome.navSections (section ids for the nav); it draws decor.texture in every theme, so an older texture that did not draw becomes none (keepOldTexture above).
  // v20 only lets more text take inline marks: section text described with MARKS draws **bold**, *italic* and ==accent colour==, and the bio and the custom text draw ==accent colour== too. No field changes, so there is nothing to move: an older text draws as before unless it already held such a mark (a sign with a space beside it, like 2 * 3, stays text).
  // v21 only adds the highlights section kind (pictures in a flowing strip) and the blog section kind (posts with their own pages).
  // v22 only adds the optional activity `github`: a person's real public GitHub contributions, copied by the builder, drawn in place of the seed's made-up year.
  // v23 only raises limits: a gallery section takes up to 100 pictures (was 24), a project's own gallery up to 24 (was 6).
  // v24 only adds the optional `category` on gallery pictures and on projects: a word to group by, drawn as filter buttons when 2 or more differ.
  // v25 only adds the optional `page` on a section: its full list on its own page, the first few on the home page.
  // v26 only adds MP4 videos as uploads (`.mp4` paths) and the optional `poster` of an upload: a video's still picture.
  // v27 only adds the optional `readme`: the GitHub profile README's own blocks (cards on or off, in order, and the person's own text; the cards are header, bio, links, skills, stats, experience, projects and education). The site never reads it.
  // v28 only adds the optional `readme.own`: the README's own copy of a card's text, links and lists, so the README can change without the site.
  // v29 only adds the optional `readme.look` (the README's own design: theme, palette, mode, corners, motion, part colours and theme choices, apart from the site's), `readme.name` (true: a `# name` line at the top), `readme.bar` (false: no accent bar on the header card) and `readme.markdown` (the person's own README.md).
  // v30 only adds the video section kind.
  // v31 only adds the optional `look.textSize`: the page's base text size in px (12 to 24), which scales all text, buttons and tags.
  // v33 only adds the optional `profile.shortName` (the name a theme sets large, like Studio's, and in the top bar) and the hero's optional `quote` (`text` and `by`, the pull quote on Paper's front page).
  // v34 only adds the optional `site.credit` (false: no "Built with PortfolioForge" link in the footer).
  // v32 replaces the 'blocks' game (Poster puzzle) with 'chase' (Poster chase), in each hero's `game` and `games` (renameGame above).
  // (`pnpm new:section` adds a line here for each kind it adds.)
  if (typeof version === 'number' && Number.isInteger(version) && version >= 1 && version < SCHEMA_VERSION)
    return { ...file, schemaVersion: SCHEMA_VERSION };
  return raw;
}

const formatPath = (path: PropertyKey[]) =>
  path.reduce<string>(
    (out, key) => (typeof key === 'number' ? `${out}[${key}]` : out ? `${out}.${String(key)}` : String(key)),
    ''
  ) || '(root)';

/** zod's own words for size limits are for developers; people filling a form get these. */
function plain(i: z.core.$ZodIssue): string {
  if (i.code === 'too_small' && i.origin === 'string')
    return Number(i.minimum) <= 1 ? 'Required' : `Use at least ${i.minimum} characters`;
  if (i.code === 'too_big' && i.origin === 'string') return `Use ${i.maximum} characters or fewer`;
  if (i.code === 'too_small' && i.origin === 'array') return `Add at least ${i.minimum}`;
  if (i.code === 'too_big' && i.origin === 'array') return `Keep ${i.maximum} or fewer`;
  return i.message;
}

export const toIssues = (error: z.ZodError): Issue[] =>
  error.issues.map((i) => ({ path: formatPath(i.path), message: plain(i) }));

/** Pass to `safeParse` as `{ error: explain }`: an unknown key also lists the keys that are allowed there. */
export const explain: z.core.$ZodErrorMap = (iss) => {
  if (iss.code !== 'unrecognized_keys') return undefined;
  const shape = (iss.inst?._zod.def as { shape?: Record<string, unknown> } | undefined)?.shape;
  if (!shape) return undefined;
  const keys = iss.keys.map((k) => `"${k}"`).join(', ');
  return `Unknown key${iss.keys.length > 1 ? 's' : ''} ${keys}. Allowed: ${Object.keys(shape).join(', ')}`;
};

export function parseConfig(raw: unknown): ParseResult {
  const result = PortfolioConfig.safeParse(migrate(raw), { error: explain });
  return result.success ? { ok: true, config: result.data } : { ok: false, issues: toIssues(result.error) };
}

/** The one way to write a config to disk: schema key order, 2-space indent, trailing newline. */
export const serializeConfig = (config: PortfolioConfig) => JSON.stringify(config, null, 2) + '\n';
