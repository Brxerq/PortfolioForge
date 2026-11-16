import { Avatar, Ctas, HeroMedia, Status, type HeroProps } from '../parts';
import { CvButton } from '../../cv-button';

export default function Centered(props: HeroProps) {
  const { profile, headingId } = props.ctx;
  return (
    <div className="pf-hero-centered">
      <HeroMedia {...props} />
      <Avatar {...props} className="pf-hero-centered-avatar" />
      <Status {...props} />
      <h1 id={headingId} className="pf-hero-centered-name">
        {profile.name}
      </h1>
      {profile.headline && <p className="pf-hero-headline">{profile.headline}</p>}
      <Ctas {...props} />
      <CvButton ctx={props.ctx} />
    </div>
  );
}
