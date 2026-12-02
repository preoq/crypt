import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { Icon } from '../atoms/Icon';

type IconName = ComponentProps<typeof Icon>['name'];

const item =
  'flex h-9.5 w-full cursor-pointer items-center gap-3 px-4 text-left no-underline outline-none data-highlighted:bg-selection';

/** Molecule: the popover a dropdown menu opens, with the hard shadow. */
export function MenuContent({ className = '', ...props }: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        className={`z-40 min-w-60 border-[1.5px] border-ink bg-surface py-1 shadow-hard ${className}`}
        {...props}
      />
    </DropdownMenu.Portal>
  );
}

interface MenuItemProps extends Omit<ComponentProps<typeof DropdownMenu.Item>, 'children'> {
  icon: IconName;
  children: ReactNode;
  /** Right-aligned extra: a shortcut, a ".zip" label, a Pro tag. */
  tail?: ReactNode;
  danger?: boolean;
}

/** Molecule: a menu row with a 16px icon. */
export function MenuItem({ icon, children, tail, danger = false, className = '', ...props }: MenuItemProps) {
  return (
    <DropdownMenu.Item className={`${item} ${danger ? 'text-accent' : ''} ${className}`} {...props}>
      <Icon name={icon} size={16} />
      {children}
      {tail && <span className="ml-auto">{tail}</span>}
    </DropdownMenu.Item>
  );
}

/** Molecule: a menu row that navigates. */
export function MenuLink({ icon, href, children }: { icon: IconName; href: string; children: ReactNode }) {
  return (
    <DropdownMenu.Item asChild className={item}>
      <Link href={href}>
        <Icon name={icon} size={16} />
        {children}
      </Link>
    </DropdownMenu.Item>
  );
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="my-1 border-t border-dashed border-rule" />;
}
