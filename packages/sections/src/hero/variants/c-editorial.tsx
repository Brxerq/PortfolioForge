import { Avatar, Ctas, HeroMedia, Status, type HeroProps } from '../parts';
import { CvButton } from '../../cv-button';

export default function Editorial(props: HeroProps) {
  const { profile, headingId } = props.ctx;
  return (
    <div className="pf-hero-editorial">
      <HeroMedia {...props} />
      <h1 id={headingId} className="pf-hero-editorial-name">
        {profile.name}
      </h1>
      <div className="pf-hero-editorial-row">
        <Avatar {...props} className="pf-hero-editorial-avatar" />
        <div>
          {profile.headline && <p className="pf-hero-headline">{profile.headline}</p>}
          <Status {...props} />
        </div>
      </div>
      <Ctas {...props} asLinks />
      <CvButton ctx={props.ctx} asLink />
    </div>
  );
}
