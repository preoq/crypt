import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useSignOut } from '../authClient';
import { Icon } from '../atoms/Icon';
import { Kbd } from '../atoms/Kbd';
import { MenuContent, MenuItem, MenuLink, MenuSeparator } from '../molecules/Menu';

interface AccountMenuProps {
  name: string;
  /** The avatar letter. */
  initial: string;
}

/** Organism: the account row at the sidebar's foot and the menu it opens upward. */
export function AccountMenu({ name, initial }: AccountMenuProps) {
  const signOut = useSignOut();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="group flex h-10 w-full items-center gap-3 px-1">
        <span aria-hidden="true" className="grid size-7 flex-none place-items-center bg-ink font-display text-[18px] leading-none text-paper">
          {initial}
        </span>
        <span className="min-w-0 truncate">{name}</span>
        <span className="ml-auto group-data-[state=open]:hidden">
          <Icon name="chevronDown" size={16} />
        </span>
        <span className="ml-auto hidden group-data-[state=open]:inline">
          <Icon name="chevronUp" size={16} />
        </span>
      </DropdownMenu.Trigger>
      <MenuContent side="top" align="start" sideOffset={20} aria-label="Account" className="w-(--radix-dropdown-menu-trigger-width)">
        <MenuLink icon="home" href="/">
          Home
        </MenuLink>
        <MenuLink icon="target" href="/goals">
          Goals
        </MenuLink>
        <MenuLink icon="vocab" href="/vocabulary">
          All vocabulary
        </MenuLink>
        <MenuLink icon="settings" href="/settings">
          Settings
        </MenuLink>
        <MenuItem icon="keyboard" tail={<Kbd>?</Kbd>}>
          Shortcuts
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon="upgrade">Upgrade to Pro</MenuItem>
        <MenuItem icon="logout" onSelect={signOut}>
          Log out
        </MenuItem>
      </MenuContent>
    </DropdownMenu.Root>
  );
}
