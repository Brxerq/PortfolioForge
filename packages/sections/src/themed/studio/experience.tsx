import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { Deck } from './experience-deck';
import { period, tones, titleOf } from './kit';

/** The jobs as a deck of leaning cards (experience-deck.tsx); the logos are drawn here, on the server. */
export default function StudioExperience({ content, tokens, ctx }: VariantProps<ExperienceContent>) {
  const tone = tones(tokens);
  return (
    <Deck
      ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'experience') }}
      t={ctx.strings.section}
      now={(ctx.words as Words).now}
      entries={content.items.map((item, index) => ({
        item,
        index,
        tone: tone(index),
        // Formatted here, on the server, so the page and its hydration read the same words.
        dates: item.positions.map((p) => [period(p.start, ctx.language), p.end ? period(p.end, ctx.language) : null]),
        logo: item.logo ? (
          <Picture
            image={item.logo}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={fill(ctx.strings.section.logo, { company: item.company })}
            className="size-full object-cover"
          />
        ) : null
      }))}
    />
  );
}
