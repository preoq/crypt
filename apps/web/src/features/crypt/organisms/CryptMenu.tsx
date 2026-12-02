import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useRef, type Ref } from 'react';
import { Icon } from '../../../shared/atoms/Icon';
import { IconButton } from '../../../shared/atoms/IconButton';
import { MenuContent, MenuItem, MenuLink, MenuSeparator } from '../../../shared/molecules/Menu';

interface CryptMenuProps {
  cryptId: string;
  triggerRef: Ref<HTMLButtonElement>;
  onRename: () => void;
  onMarkDone: () => void;
  onDelete: () => void;
}

/** Organism: the ⋯ menu in the page corner. Add to a goal, Intrigue and Export arrive with their own tasks. */
export function CryptMenu({ cryptId, triggerRef, onRename, onMarkDone, onDelete }: CryptMenuProps) {
  // Rename and Delete move focus (to the rename field, to the dialog). They run once the menu has closed:
  // run earlier, the menu's focus trap pulls focus back and then drops it on <body>.
  const afterClose = useRef<(() => void) | null>(null);
  const handOff = (action: () => void) => () => {
    afterClose.current = action;
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton ref={triggerRef} label="Crypt menu">
          <Icon name="more" />
        </IconButton>
      </DropdownMenu.Trigger>
      <MenuContent
        align="end"
        sideOffset={8}
        aria-label="Crypt menu"
        className="w-65"
        onCloseAutoFocus={(event) => {
          const action = afterClose.current;
          if (!action) return;
          afterClose.current = null;
          event.preventDefault();
          action();
        }}
      >
        <MenuLink icon="vocab" href={`/crypts/${cryptId}/vocabulary`}>
          Vocabulary
        </MenuLink>
        <MenuItem icon="rename" onSelect={handOff(onRename)}>
          Rename
        </MenuItem>
        <MenuItem icon="check" onSelect={onMarkDone}>
          Mark as done
        </MenuItem>
        <MenuItem icon="target">Add to a goal</MenuItem>
        <MenuItem
          icon="flip"
          tail={
            <span className="inline-flex items-center gap-0.75 border border-ink-quiet px-1 text-[10px] tracking-[0.14em] text-ink-quiet">
              <Icon name="lock" size={10} /> Pro
            </span>
          }
        >
          Intrigue
        </MenuItem>
        <MenuItem icon="export" tail={<span className="text-label text-ink-quiet uppercase">.zip</span>}>
          Export
        </MenuItem>
        <MenuLink icon="settings" href="/settings">
          Settings
        </MenuLink>
        <MenuSeparator />
        <MenuItem icon="trash" danger onSelect={handOff(onDelete)}>
          Delete crypt
        </MenuItem>
      </MenuContent>
    </DropdownMenu.Root>
  );
}
