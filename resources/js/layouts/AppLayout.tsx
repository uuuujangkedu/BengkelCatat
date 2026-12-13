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
            label: 'Cari Motor',
            match: (url) => url === '/motor' || (url.startsWith('/motor/') && url !== '/motor/tambah'),
            icon: <SearchIcon />,
        },
        {
            href: '/motor/tambah',
            label: 'Tambah',
            match: (url) => url === '/motor/tambah',
            icon: <PlusCircleIcon />,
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
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-surface sm:border-x sm:border-line sm:shadow-sm">
                <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
                    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {backHref ? (
                                <Link
                                    href={backHref}
                                    aria-label="Kembali"
                                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-ink transition hover:bg-surface active:scale-[0.98]"
                                >
                                    <BackIcon />
                                </Link>
                            ) : (
                                <span
                                    aria-hidden="true"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white"
                                >
                                    <WrenchIcon />
                                </span>
                            )}

                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold tracking-wide text-muted uppercase">
                                    {workshopName ?? appName}
                                </p>
                                <h1 className="truncate text-base leading-tight font-bold text-ink">{title}</h1>
                                {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            {headerAction}
                            {user && !headerAction && (
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="inline-flex min-h-11 items-center rounded-xl border border-line bg-card px-3 text-xs font-semibold text-muted transition hover:bg-surface hover:text-ink"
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
                            className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-900"
                        >
                            {notice}
                        </div>
                    )}

                    {children}
                </main>

                <nav
                    aria-label="Navigasi utama"
                    className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm"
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
                                        className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition ${
                                            active ? 'text-brand' : 'text-muted hover:text-ink'
                                        }`}
                                    >
                                        <span
                                            className={`inline-flex h-8 w-12 items-center justify-center rounded-full transition ${
                                                active ? 'bg-brand-soft' : ''
                                            }`}
                                        >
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

function WrenchIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
                d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.4 7.4l-6.7 6.7a2.1 2.1 0 1 1-3-3l6.7-6.7a5.5 5.5 0 0 1 7.4-7.4l-3.1 3.1Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BackIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BellIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
                d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9ZM13.73 21a2 2 0 0 1-3.46 0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function SearchIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

function PlusCircleIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

function UsersIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
                d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
