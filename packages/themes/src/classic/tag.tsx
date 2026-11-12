import { cn } from './cn';

export function Tag({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="tag"
      className={cn(
        'prism inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}
