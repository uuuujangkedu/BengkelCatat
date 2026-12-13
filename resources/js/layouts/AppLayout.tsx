import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '@/types';

interface AppLayoutProps {
    title: string;
    subtitle?: string;
    backHref?: string;
    headerAction?: ReactNode;
    children: ReactNode;
}

interface NavItem {
    href: string;
    label: string;
    match: (url: string) => boolean;
    icon: ReactNode;
}

export default function AppLayout({ title, subtitle, backHref, headerAction, children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0] ?? '/';
    const appName = page.props.name || 'BengkelCatat';
    const user = page.props.auth?.user ?? null;
    const workshopName = user?.workshopName;
    const isOwner = user?.role === 'owner';

    const flashToast = page.flash?.toast;
    const notice =
        typeof flashToast === 'string'
            ? flashToast
            : typeof page.props.status === 'string' && page.props.status.length > 0
              ? page.props.status
              : null;

    const navItems: NavItem[] = [
        {
            href: '/',
            label: 'Pengingat',
            match: (url) => url === '/',
            icon: <BellIcon />,
        },
        {
            href: '/motor',
            label: 'Motor',
            match: (url) => url === '/motor' || (url.startsWith('/motor/') && url !== '/motor/tambah'),
            icon: <SearchIcon />,
        },
        {
            href: '/motor/tambah',
            label: 'Tambah',
            match: (url) => url === '/motor/tambah',
            icon: <PlusIcon />,
        },
        ...(isOwner
            ? [
                  {
                      href: '/staf',
                      label: 'Staf',
                      match: (url: string) => url.startsWith('/staf'),
                      icon: <UsersIcon />,
                  },
              ]
            : []),
    ];

    return (
        <div className="min-h-dvh bg-surface text-ink">
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-surface sm:border-x sm:border-line">
                <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-xs">
                    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
                        <div className="flex min-w-0 items-center gap-3">
                            {backHref ? (
                                <Link
                                    href={backHref}
                                    aria-label="Kembali"
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-card text-ink-secondary transition-[color,background-color,transform] duration-150 ease-ui hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                                >
                                    <BackIcon />
                                </Link>
                            ) : (
                                <span
                                    aria-hidden="true"
                                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-ink"
                                >
                                    <BrandMark />
                                </span>
                            )}

                            <div className="min-w-0">
                                <p className="truncate text-xs leading-4 text-ink-muted">{workshopName ?? appName}</p>
                                <h1 className="truncate text-base leading-5 font-semibold text-ink">{title}</h1>
                                {subtitle && <p className="truncate text-xs leading-4 text-ink-muted">{subtitle}</p>}
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            {headerAction}
                            {user && !headerAction && (
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-medium text-ink-secondary transition-colors duration-150 ease-ui hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                                >
                                    Keluar
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-4 pt-4 pb-24">
                    {notice && (
                        <div
                            role="status"
                            className="mb-4 flex items-center gap-2 rounded-lg border border-positive/20 bg-positive-soft px-3 py-3 text-sm leading-5 font-medium text-positive"
                        >
                            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-positive" />
                            <span>{notice}</span>
                        </div>
                    )}

                    {children}
                </main>

                <nav
                    aria-label="Navigasi utama"
                    className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs"
                >
                    <ul
                        className={`mx-auto grid w-full max-w-md ${
                            navItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
                        }`}
                    >
                        {navItems.map((item) => {
                            const active = item.match(currentUrl);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs leading-4 font-medium transition-colors duration-150 ease-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40 ${
                                            active ? 'text-accent' : 'text-ink-muted hover:text-ink'
                                        }`}
                                    >
                                        {active && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-x-4 top-0 h-0.5 rounded-b-xs bg-accent"
                                            />
                                        )}
                                        <span className="inline-flex h-5 w-5 items-center justify-center">
                                            {item.icon}
                                        </span>
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>
        </div>
    );
}

export function BrandMark() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
                d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.4 7.4l-6.7 6.7a2.1 2.1 0 1 1-3-3l6.7-6.7a5.5 5.5 0 0 1 7.4-7.4l-3.1 3.1Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BackIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BellIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
                d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9ZM13.73 21a2 2 0 0 1-3.46 0"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function SearchIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

function PlusIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

function UsersIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
                d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
