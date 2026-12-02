'use client';

import * as RadixToast from '@radix-ui/react-toast';
import { useCallback, useState, type ReactNode } from 'react';
import { ShowToast } from './useToast';

/** Shows a short confirmation ("Marked as done") at the bottom centre for 3 s. Mounted once, in providers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const show = useCallback((message: string) => setToast((last) => ({ id: (last?.id ?? 0) + 1, message })), []);

  return (
    <ShowToast.Provider value={show}>
      <RadixToast.Provider duration={3000}>
        {children}
        {toast && (
          <RadixToast.Root
            key={toast.id}
            type="background"
            onOpenChange={(open) => !open && setToast(null)}
            className="flex h-10 items-center bg-ink px-6 text-[13px] text-paper"
          >
            <RadixToast.Description>{toast.message}</RadixToast.Description>
          </RadixToast.Root>
        )}
        <RadixToast.Viewport className="fixed bottom-8 left-1/2 z-90 m-0 -translate-x-1/2 list-none p-0" />
      </RadixToast.Provider>
    </ShowToast.Provider>
  );
}
