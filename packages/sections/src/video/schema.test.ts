import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, renderIssues } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '../index';
import { videoEmbed, videoSchema } from './schema';

describe('videoEmbed', () => {
  it('reads the id of a YouTube or Vimeo address and builds the player from it alone', () => {
    const yt = 'https://www.youtube-nocookie.com/embed/abcDEF12_-x?autoplay=1&rel=0';
    for (const link of [
      'https://www.youtube.com/watch?v=abcDEF12_-x',
      'https://youtube.com/watch?v=abcDEF12_-x&t=42s&list=x',
      'https://m.youtube.com/watch?v=abcDEF12_-x',
      'https://youtu.be/abcDEF12_-x?si=x',
      'https://www.youtube.com/shorts/abcDEF12_-x',
      'https://www.youtube-nocookie.com/embed/abcDEF12_-x',
      'HTTPS://WWW.YOUTUBE.COM/watch?v=abcDEF12_-x'
    ])
      expect(videoEmbed(link), link).toEqual({ host: 'YouTube', src: yt });
    expect(videoEmbed('https://vimeo.com/123456')).toEqual({
      host: 'Vimeo',
      src: 'https://player.vimeo.com/video/123456?autoplay=1&dnt=1'
    });
    expect(videoEmbed('https://vimeo.com/123456/abc123')?.src).toBe(
      'https://player.vimeo.com/video/123456?autoplay=1&dnt=1&h=abc123'
    );
    expect(videoEmbed('https://player.vimeo.com/video/123456?h=abc123')?.src).toBe(
      'https://player.vimeo.com/video/123456?autoplay=1&dnt=1&h=abc123'
    );
  });

  it('refuses every other address, so nothing of the person reaches the player', () => {
    for (const link of [
      'http://www.youtube.com/watch?v=abcDEF12_-x',
      'https://youtube.com.evil.example/watch?v=abcDEF12_-x',
      'https://evil.example/www.youtube.com/watch?v=abcDEF12_-x',
      'https://user@www.youtube.com/watch?v=abcDEF12_-x',
      'https://www.youtube.com:8443/watch?v=abcDEF12_-x',
      'https://www.youtube.com/watch?v=abc"><script>',
      'https://www.youtube.com/watch?v=abcDEF12_-x1',
      'https://www.youtube.com/watch/abcDEF12_-x',
      'https://youtu.be/abcDEF12_-x/more',
      'https://vimeo.com/123456/abc"onload',
      'https://vimeo.com/channels/staffpicks/123',
      'https://player.vimeo.com/123456',
      'javascript:alert(1)',
      'www.youtube.com/watch?v=abcDEF12_-x',
      'not a link'
    ])
      expect(videoEmbed(link), link).toBeUndefined();
    expect(videoSchema.safeParse({ link: 'https://evil.example/v.mp4' }).success).toBe(false);
  });
});

describe('video section', () => {
  const video = (content: object, assets: PortfolioConfig['assets'] = {}): PortfolioConfig => ({
    ...demoConfig,
    assets,
    sections: [{ id: 'intro', kind: 'video', variant: 'classic', enabled: true, content }]
  });
  const mp4 = {
    path: 'uploads/0123456789abcdef.mp4',
    width: 16,
    height: 9,
    bytes: 1,
    alt: 'Me saying hello',
    decorative: false
  };
  const png = {
    path: 'uploads/fedcba9876543210.webp',
    width: 16,
    height: 9,
    bytes: 1,
    alt: 'Still',
    decorative: false
  };

  it('takes an MP4 in `video` and a picture in `poster`, nothing else', () => {
    expect(renderIssues(video({ video: { asset: 'v' } }, { v: mp4 }), registry)).toEqual([]);
    expect(renderIssues(video({ video: { asset: 'p' } }, { p: png }), registry).map((i) => i.path)).toEqual([
      'sections[0].content.video.asset'
    ]);
    expect(
      renderIssues(video({ link: 'https://youtu.be/abcDEF12_-x', poster: { asset: 'v' } }, { v: mp4 }), registry).map(
        (i) => i.path
      )
    ).toEqual(['sections[0].content.poster.asset']);
  });

  it('draws an upload as a player with controls, and a link as a link until Play, with nothing from outside', () => {
    const draw = (c: PortfolioConfig) => renderToStaticMarkup(createElement(Page, { config: c, registry }));
    const own = draw(video({ video: { asset: 'v' }, transcript: 'Hello.' }, { v: mp4 }));
    expect(own).toMatch(/<video[^>]* controls/);
    expect(own).not.toMatch(/<video[^>]* (autoplay|muted|loop)[= >]/i);
    expect(own).toContain('Transcript');
    const linked = draw(video({ link: 'https://youtu.be/abcDEF12_-x' }));
    expect(linked).toContain('href="https://youtu.be/abcDEF12_-x"');
    expect(linked).toContain('aria-label="Play video:');
    expect(linked).not.toMatch(/<iframe|youtube-nocookie/);
    for (const variant of ['split', 'cinema']) {
      const c = video({ video: { asset: 'v' } }, { v: { ...mp4, decorative: true } });
      const html = draw({ ...c, sections: c.sections.map((s) => ({ ...s, variant })) });
      // A video the visitor plays is never decorative: its alt text names the player.
      expect(html, variant).toMatch(/<video[^>]* controls[^>]*aria-label="Me saying hello"/);
    }
  });
});
