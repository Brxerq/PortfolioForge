import { cn } from './cn';

export function IconTile({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="icon-tile"
      className={cn(
        'bevel flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md select-none',
        'text-muted-foreground',
        '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
        className
      )}
      {...props}
    />
  );
}
