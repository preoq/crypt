import { useRouter } from 'next/navigation';
import { useShortcuts } from '../useShortcuts';

/** Esc leaves a focus view for the page it came from, unless the page gives Esc another job first (menus, dialogs, tooltips and popovers close themselves first). */
export function useFocusView(back: string, onEscape?: () => void) {
  const router = useRouter();
  useShortcuts({ escape: onEscape ?? (() => router.push(back)) });
}
