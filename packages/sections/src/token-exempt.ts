/**
 * Section files the token rule (`sections.test.ts`) lets keep raw colours, each with its reason. Every other section
 * file uses tokens only (docs/tokens.md). A file here must still hold a raw colour, or the test asks to remove it.
 */
export const tokenExempt: { file: string; reason: string }[] = [
  {
    file: 'hero/games/football/draw.ts',
    reason:
      'pixel-art stadium, pitch, kits and goal plate in fixed day and night colours that match the sprite sheet in players.ts'
  },
  {
    file: 'hero/games/cricket/draw.ts',
    reason:
      'pixel-art players, stadium and result plate in fixed colours that match the stadium pictures and sprite sheet in art.ts'
  },
  {
    file: 'hero/games/volleyball/draw.ts',
    reason: 'the net, post and shadows are drawn over the fixed-colour beach pictures in art.ts and must match them'
  },
  {
    file: 'hero/games/pads.css',
    reason:
      'football, volleyball and cricket keep the dark panel, white touch buttons and amber main button of their fixed-colour pixel art in every theme'
  }
];
