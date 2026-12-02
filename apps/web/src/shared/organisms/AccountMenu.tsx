import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useSignOut } from '../authClient';
import { Icon } from '../atoms/Icon';
import { Kbd } from '../atoms/Kbd';
import { MenuContent, MenuItem, MenuLink, MenuSeparator } from '../molecules/Menu';

interface AccountMenuProps {
  user: { name: string; email: string };
  /** Home's footer: the row is only as wide as its content, always shows the up chevron, and its menu sits just above it. */
  compact?: boolean;
}

/** Organism: the account row (at the sidebar's or Home's foot) and the menu it opens upward. */
export function AccountMenu({ user, compact = false }: AccountMenuProps) {
  const signOut = useSignOut();
  // A new account has no name until onboarding saves one.
  const name = user.name || user.email;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={`group flex h-10 items-center gap-3 px-1 ${compact ? '' : 'w-full'}`}>
        <span aria-hidden="true" className="grid size-7 flex-none place-items-center bg-ink font-display text-[18px] leading-none text-paper">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 truncate">{name}</span>
        <span className={`ml-auto ${compact ? 'hidden' : 'group-data-[state=open]:hidden'}`}>
          <Icon name="chevronDown" size={16} />
        </span>
        <span className={`ml-auto ${compact ? 'flex' : 'hidden group-data-[state=open]:inline'}`}>
          <Icon name="chevronUp" size={16} />
        </span>
      </DropdownMenu.Trigger>
      <MenuContent
        side="top"
        align="start"
        sideOffset={compact ? 4 : 20}
        aria-label="Account"
        className={compact ? '' : 'w-(--radix-dropdown-menu-trigger-width)'}
      >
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
