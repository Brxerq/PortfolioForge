'use client';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { ReactNode } from 'react';

interface TooltipProps {
  label: string;
  children: ReactNode;
  placement?: 'top' | 'right' | 'bottom' | 'left';
}

export const Tooltip = ({ label, children, placement = 'top' }: TooltipProps) => {
  // Its own provider, so sections draw under any theme's shell, or none.
  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={placement}
            className="z-[1800] rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md"
          >
            {label}
            <TooltipPrimitive.Arrow className="fill-foreground" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
};
