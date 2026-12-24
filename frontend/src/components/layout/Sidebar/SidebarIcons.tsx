import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* User */

export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
    </BaseIcon>
  );
}

/* Discover challenges */

export function CompassIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9.5" />

      <path d="m16.5 7.5-3 6-6 3 3-6z" />

      <circle
        cx="12"
        cy="12"
        r="0.8"
        fill="currentColor"
        stroke="none"
      />
    </BaseIcon>
  );
}

/* My challenges */

export function TargetIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="5.5" />

      <circle
        cx="12"
        cy="12"
        r="1.8"
        fill="currentColor"
        stroke="none"
      />
    </BaseIcon>
  );
}

/* Create challenge */

export function CreateIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />

      <path d="M12 7.5v9" />
      <path d="M7.5 12h9" />
    </BaseIcon>
  );
}

/* Edit challenge */

export function EditIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 20h9" />

      <path
        d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"
      />

      <path d="m14.5 5.5 3 3" />
    </BaseIcon>
  );
}

/* Collapse / expand */

export function CollapseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 6 6 6-6 6" />
      <path d="m12 6 6 6-6 6" />
    </BaseIcon>
  );
}

/* Mobile menu */

export function MenuIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </BaseIcon>
  );
}

/* Close */

export function CloseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </BaseIcon>
  );
}

/* User dropdown */

export function ChevronDownIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </BaseIcon>
  );
}

/* Login */

export function LoginIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H3" />
    </BaseIcon>
  );
}

/* Register */

export function RegisterIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="7" r="4" />

      <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />

      <path d="M19 8v6" />
      <path d="M16 11h6" />
    </BaseIcon>
  );
}