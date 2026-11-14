import type { Profile } from '@portfolioforge/schema';
import { socialIcon } from './social-icons';
import { socialLabel, useStrings } from './strings';
import { cn } from './cn';

const Footer = ({ className, name, socials }: { className?: string; name: string; socials: Profile['socials'] }) => {
  const strings = useStrings();
  return (
    <footer className={cn('max-w-[100vw] overflow-x-clip px-2', className)}>
      <div
        className={cn(
          'screen-line-top site-frame mx-auto border-x border-line px-4 py-4',
          // As wide as the content column (look.width), but never under 48rem: the bar's links do not fit in less.
          'md:max-w-[max(var(--content-width,48rem),48rem)]'
        )}
      >
        <div className="flex w-full flex-col-reverse items-center justify-center gap-3 md:flex-row md:justify-between">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} {name}
          </p>
          <div className="text-center">
            {socials.map((sc) => (
              <a
                key={sc.href}
                href={sc.href}
                target={sc.kind === 'email' ? undefined : '_blank'}
                rel={sc.kind === 'email' ? undefined : 'noopener noreferrer'}
                aria-label={socialLabel(strings, sc.kind)}
                className="inline-flex size-10 items-center justify-center rounded-full text-lg text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
              >
                {socialIcon(sc.kind)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
