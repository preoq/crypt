import * as AlertDialog from '@radix-ui/react-alert-dialog';
import type { ReactNode } from 'react';
import { Button } from '../atoms/Button';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  /** Where focus goes on close; defaults to Radix's choice. */
  returnFocusTo?: () => HTMLElement | null;
}

/** Organism: confirm a destructive action. Cancel has focus when it opens; Esc or Cancel closes it. */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm, returnFocusTo }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-60 bg-scrim" />
        <AlertDialog.Content
          onCloseAutoFocus={(event) => {
            const target = returnFocusTo?.();
            if (!target) return;
            event.preventDefault();
            target.focus();
          }}
          className="fixed top-1/2 left-1/2 z-70 w-110 -translate-1/2 border-[1.5px] border-ink bg-surface p-6 shadow-hard"
        >
          <AlertDialog.Title className="font-display text-title-m">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-3 mb-6 text-small">{description}</AlertDialog.Description>
          <div className="flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="ghost">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
