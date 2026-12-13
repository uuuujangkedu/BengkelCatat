import { Form, Link } from '@inertiajs/react';

import { LicensePlate } from '@/components/LicensePlate';
import AppLayout from '@/layouts/AppLayout';

interface MotorcycleItem {
    id: number;
    plate: string;
    brandModel: string;
    customerName: string;
    customerWhatsapp: string;
}

interface Props {
    motorcycles: MotorcycleItem[];
    search: string;
}

export default function Index({ motorcycles, search }: Props) {
    return (
        <AppLayout title="Motor" subtitle="Cari plat, tipe motor, atau pelanggan">
            <section className="flex flex-col gap-4">
                <Form action="/motor" method="get" className="flex gap-2">
                    {({ processing }) => (
                        <>
                            <label htmlFor="search-motor" className="sr-only">
                                Cari plat atau nama pelanggan
                            </label>
                            <input
                                id="search-motor"
                                name="q"
                                type="search"
                                defaultValue={search}
                                placeholder="Cari plat atau nama"
                                className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-card px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                            >
                                Cari
                            </button>
                        </>
                    )}
                </Form>

                {search.length > 0 && (
                    <div className="flex items-center justify-between gap-2 text-xs leading-4 text-ink-muted">
                        <p className="truncate">
                            Hasil untuk <span className="font-medium text-ink">{search}</span>
                        </p>
                        <Link href="/motor" className="shrink-0 font-medium text-accent hover:underline">
                            Reset
                        </Link>
                    </div>
                )}

                {motorcycles.length === 0 ? (
                    <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                        <h2 className="text-base leading-6 font-medium text-ink">
                            {search.length > 0 ? 'Motor tidak ditemukan' : 'Belum ada data motor'}
                        </h2>
                        <p className="mt-1 text-sm leading-5 text-ink-secondary">
                            {search.length > 0
                                ? 'Coba kata kunci lain atau daftarkan motor baru'
                                : 'Tambahkan pelanggan dan motor pertama untuk mulai mencatat servis'}
                        </p>
                        <Link
                            href="/motor/tambah"
                            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                        >
                            Tambah motor baru
                        </Link>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {motorcycles.map((motorcycle) => (
                            <li key={motorcycle.id}>
                                <Link
                                    href={`/motor/${motorcycle.id}`}
                                    className="block rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,transform] duration-150 ease-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.99]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <LicensePlate plate={motorcycle.plate} />
                                            <p className="mt-2 truncate text-base leading-5 font-medium text-ink">
                                                {motorcycle.brandModel}
                                            </p>
                                            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm leading-5 text-ink-secondary">
                                                <span className="truncate">{motorcycle.customerName}</span>
                                                <span aria-hidden="true" className="text-ink-muted">
                                                    ·
                                                </span>
                                                <span className="font-mono text-xs text-ink-muted tabular-nums">
                                                    {motorcycle.customerWhatsapp}
                                                </span>
                                            </p>
                                        </div>
                                        <span aria-hidden="true" className="mt-1 shrink-0 text-ink-muted">
                                            <ChevronRightIcon />
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </AppLayout>
    );
}

function ChevronRightIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
                d="m9 18 6-6-6-6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
