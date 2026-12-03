import { useRouter } from 'next/navigation';
import { useShortcuts } from '../useShortcuts';

/** Esc leaves a focus view for the page it came from (menus and dialogs close themselves first). */
export function useFocusView(back: string) {
  const router = useRouter();
  useShortcuts({ escape: () => router.push(back) });
}
