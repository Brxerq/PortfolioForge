import type { VariantProps } from '@portfolioforge/engine';
import { themeOptionValues } from '@portfolioforge/schema';
import { plain } from '@portfolioforge/schema/marks';
import { Strip } from '@portfolioforge/themes/studio-strip';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import { titleOf } from './kit';
import { Board } from './tier2-board';

/**
 * Where the work went, as the reference: a yellow tile with the count and the section's name ("12 countries")
 * beside a strip of the place names on the ink, running with the marquee option. Each name is a list item.
 */
export default function StudioClients({ content, ctx, tokens }: VariantProps<ClientsContent>) {
  const names = content.places.map((place) => plain(place.name));
  return (
    <Board ctx={ctx} kind="clients">
      {names.length ? (
        <div className="st-tally st-rise">
          <p className="st-tally-count" data-tile="3" aria-hidden="true">
            <b>{new Intl.NumberFormat(ctx.language).format(names.length)}</b> <bdi>{titleOf(ctx, 'clients')}</bdi>
          </p>
          <Strip
            items={names}
            run={Boolean(themeOptionValues(tokens.themeOptions, 'studio').marquee)}
            pause={(ctx.words as Words).pauseMarquee}
            labelledBy={ctx.headingId}
            item
            drawn={content.places.map((place) => marks(place.name))}
          />
        </div>
      ) : (
        <p className="st-lede st-rise" dir="auto">
          {fill((ctx.words as Words).basedIn, { home: content.home.label })}
        </p>
      )}
    </Board>
  );
}
