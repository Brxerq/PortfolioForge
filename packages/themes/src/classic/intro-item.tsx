import { cn } from './cn';
import { IconTile } from './icon-tile';

export { IconTile as IntroItemIcon };

export function IntroItem({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex min-w-0 items-center gap-4 font-mono text-sm', className)} {...props} />;
}

export function IntroItemContent({ className, ...props }: React.ComponentProps<'p'>) {
  return <p className={cn('min-w-0 text-balance [overflow-wrap:anywhere]', className)} {...props} />;
}

export function IntroItemLink({ className, ...props }: React.ComponentProps<'a'>) {
  return (
    <a
      className={cn('link text-foreground no-underline [overflow-wrap:anywhere] hover:underline', className)}
      {...props}
    />
  );
}
