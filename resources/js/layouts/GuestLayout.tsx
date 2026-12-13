import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '@/types';

interface GuestLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export default function GuestLayout({ title, subtitle, children }: GuestLayoutProps) {
    const { props } = usePage<SharedProps>();
    const appName = props.name || 'BengkelCatat';

    return (
        <div className="flex min-h-dvh flex-col justify-center bg-surface px-4 py-8 text-ink">
            <main className="mx-auto w-full max-w-sm">
                <div className="mb-6 flex flex-col items-center text-center">
                    <span
                        aria-hidden="true"
                        className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white shadow-xs"
                    >
                        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                            <path
                                d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.4 7.4l-6.7 6.7a2.1 2.1 0 1 1-3-3l6.7-6.7a5.5 5.5 0 0 1 7.4-7.4l-3.1 3.1Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <p className="text-xs font-semibold tracking-wider text-brand uppercase">{appName}</p>
                    <h1 className="mt-1 text-xl font-bold text-ink">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
                </div>

                <div className="rounded-2xl border border-line bg-card p-5 shadow-xs">{children}</div>
            </main>
        </div>
    );
}
