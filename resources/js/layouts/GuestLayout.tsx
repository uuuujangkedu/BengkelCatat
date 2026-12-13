import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { BrandMark } from '@/layouts/AppLayout';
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
                <div className="mb-6">
                    <div className="inline-flex items-center gap-2 text-ink">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink"
                        >
                            <BrandMark />
                        </span>
                        <span className="text-base leading-none font-semibold text-ink">{appName}</span>
                    </div>

                    <h1 className="mt-5 text-2xl leading-7 font-medium text-ink">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm leading-5 text-ink-secondary">{subtitle}</p>}
                </div>

                <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                    {children}
                </div>
            </main>
        </div>
    );
}
