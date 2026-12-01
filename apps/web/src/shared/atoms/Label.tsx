import * as LabelPrimitive from '@radix-ui/react-label';
import type { ComponentProps } from 'react';

export function Label({ className = '', ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root className={`text-xs tracking-[0.12em] text-ink-quiet uppercase ${className}`} {...props} />;
}
