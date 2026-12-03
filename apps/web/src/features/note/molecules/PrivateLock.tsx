import * as Tooltip from '@radix-ui/react-tooltip';
import { Icon } from '../../../shared/atoms/Icon';

/** Molecule: the lock on a private surface. It takes focus, and shows "Private · never read by AI" on hover and focus. */
export function PrivateLock() {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span role="img" tabIndex={0} aria-label="Private, never read by AI" className="mt-0.75 flex-none">
            <Icon name="lock" size={14} />
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          {/* Placed as in the prototype: 24px left of the lock, its bottom 27px above the lock's top. */}
          <Tooltip.Content
            side="top"
            align="start"
            sideOffset={27}
            alignOffset={-24}
            className="border-[1.5px] border-ink bg-surface px-2.5 py-1.5 text-[12px] leading-normal whitespace-nowrap shadow-hard"
          >
            Private · never read by AI
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
