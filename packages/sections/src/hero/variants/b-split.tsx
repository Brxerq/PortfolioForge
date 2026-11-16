import { Avatar, Ctas, HeroMedia, Status, type HeroProps } from '../parts';
import { CvButton } from '../../cv-button';

export default function Split(props: HeroProps) {
  const { profile, headingId } = props.ctx;
  return (
    <div className="pf-hero-split">
      <HeroMedia {...props} />
      <div className="pf-hero-split-text">
        <Status {...props} />
        <h1 id={headingId} className="pf-hero-split-name">
          {profile.name}
        </h1>
        {profile.headline && <p className="pf-hero-headline">{profile.headline}</p>}
        {profile.location && <p className="pf-hero-meta">{profile.location}</p>}
        <Ctas {...props} />
        <CvButton ctx={props.ctx} />
      </div>
      <div className="pf-hero-split-frame">
        <Avatar {...props} className="pf-hero-split-avatar" />
      </div>
    </div>
  );
}
