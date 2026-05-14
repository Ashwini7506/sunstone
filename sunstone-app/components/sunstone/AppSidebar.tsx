"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  locked?: boolean;
  badge?: string;
}

function buildNav(userId: string, workspaceId: string) {
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const primary: NavItem[] = [
    { href: base, label: "Today", icon: <HomeIcon /> },
    { href: `${base}/quests`, label: "Quests", icon: <QuestsIcon /> },
    {
      href: `${base}/portfolio`,
      label: "Portfolio",
      icon: <PortfolioIcon />,
    },
    { href: `${base}/resume`, label: "Resume", icon: <ResumeIcon /> },
  ];
  const secondary: NavItem[] = [
    {
      href: `${base}/opportunities`,
      label: "Opportunities",
      icon: <OpportunitiesIcon />,
      locked: true,
      badge: "M2",
    },
    {
      href: `${base}/applications`,
      label: "Applications",
      icon: <ApplicationsIcon />,
      locked: true,
      badge: "M2",
    },
    { href: `${base}/rewards`, label: "Rewards", icon: <RewardsIcon /> },
  ];
  const footer: NavItem[] = [
    { href: `${base}/settings`, label: "Settings", icon: <SettingsIcon /> },
  ];
  return { primary, secondary, footer };
}

export interface AppSidebarProps {
  userId: string;
  workspaceId: string;
  user: {
    name: string;
    email: string;
    image?: string | null;
    semester?: number | null;
    branch?: string | null;
  };
}

export function AppSidebar({ userId, workspaceId, user }: AppSidebarProps) {
  const pathname = usePathname();
  const { primary: PRIMARY_NAV, secondary: SECONDARY_NAV, footer: FOOTER_NAV } =
    buildNav(userId, workspaceId);
  const firstName = user.name.split(" ")[0] ?? "Student";
  const initials = user.name
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="sticky top-0 flex h-screen w-[240px] shrink-0 flex-col border-r border-zinc-100 bg-white">
      {/* Brand */}
      <Link
        href={`/${userId}/workspace/${workspaceId}/dashboard`}
        className="flex items-center gap-2.5 px-5 py-5"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
          S
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
          Sunstone
        </span>
      </Link>

      {/* Primary nav */}
      <nav className="px-3 py-2">
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[1.2px] text-zinc-400">
          Workspace
        </p>
        <ul className="space-y-0.5">
          {PRIMARY_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>
      </nav>

      {/* Secondary nav (Milestone 2+) */}
      <nav className="mt-2 px-3 py-2">
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[1.2px] text-zinc-400">
          Coming up
        </p>
        <ul className="space-y-0.5">
          {SECONDARY_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>
      </nav>

      <div className="flex-1" />

      {/* Footer nav */}
      <nav className="border-t border-zinc-100 px-3 py-2">
        <ul className="space-y-0.5">
          {FOOTER_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>
      </nav>

      {/* User card */}
      <div className="border-t border-zinc-100 p-3">
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-zinc-50">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2D5BFF] to-[#1E47D9] text-xs font-semibold text-white">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={firstName}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-zinc-900">
              {firstName}
            </p>
            <p className="truncate text-[11px] text-zinc-500">
              Sem {user.semester ?? "—"} ·{" "}
              {user.branch?.split(" ").slice(0, 2).join(" ") ?? "Student"}
            </p>
          </div>
        </div>
        <form action="/auth/signout" method="POST" className="mt-2">
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-1.5 text-left text-[11px] font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

function NavLink({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) {
  // "Today" is the bare dashboard root; everything else uses prefix-match.
  const isDashboardRoot = /^\/[^/]+\/workspace\/[^/]+\/dashboard$/.test(item.href);
  const active = isDashboardRoot
    ? pathname === item.href
    : pathname.startsWith(item.href);

  const className = `group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition ${
    active
      ? "bg-[#2D5BFF]/10 text-[#2D5BFF]"
      : item.locked
        ? "text-zinc-400"
        : "text-zinc-700 hover:bg-zinc-50"
  }`;

  if (item.locked) {
    return (
      <li>
        <div className={className + " cursor-not-allowed"}>
          <span
            className={`h-4 w-4 shrink-0 ${
              active ? "text-[#2D5BFF]" : "text-zinc-400"
            }`}
          >
            {item.icon}
          </span>
          <span className="flex-1 font-medium">{item.label}</span>
          {item.badge && (
            <span className="rounded-full bg-zinc-200 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              {item.badge}
            </span>
          )}
          <LockIcon className="h-3 w-3" />
        </div>
      </li>
    );
  }

  return (
    <li>
      <Link href={item.href} className={className}>
        <span
          className={`h-4 w-4 shrink-0 ${
            active ? "text-[#2D5BFF]" : "text-zinc-500 group-hover:text-zinc-700"
          }`}
        >
          {item.icon}
        </span>
        <span className="flex-1 font-medium">{item.label}</span>
        {item.badge && (
          <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
            {item.badge}
          </span>
        )}
      </Link>
    </li>
  );
}

// ── icons ─────────────────────────────────────────────────────────────
function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-full w-full"
    >
      {children}
    </svg>
  );
}
function HomeIcon() {
  return (
    <Svg>
      <path d="M3 12l9-9 9 9" />
      <path d="M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10" />
    </Svg>
  );
}
function QuestsIcon() {
  return (
    <Svg>
      <path d="M4 6h16M4 12h16M4 18h10" />
      <circle cx="20" cy="18" r="1.5" fill="currentColor" />
    </Svg>
  );
}
function PortfolioIcon() {
  return (
    <Svg>
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </Svg>
  );
}
function ResumeIcon() {
  return (
    <Svg>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6M9 13h6M9 17h6" />
    </Svg>
  );
}
function OpportunitiesIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Svg>
  );
}
function ApplicationsIcon() {
  return (
    <Svg>
      <path d="M4 4h16v4H4zM4 12h10v4H4zM4 20h16" />
    </Svg>
  );
}
function RewardsIcon() {
  return (
    <Svg>
      <path d="M12 2l2.5 6 6.5.5-5 4.5 1.5 6.5L12 16l-5.5 3.5L8 13 3 8.5 9.5 8z" />
    </Svg>
  );
}
function SettingsIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3h.1a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9v.1a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z" />
    </Svg>
  );
}
function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}
