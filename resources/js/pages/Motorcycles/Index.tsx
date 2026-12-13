import { Form, Link } from '@inertiajs/react';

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
        <AppLayout title="Cari Motor" subtitle="Cari plat, merek, atau nama pelanggan">
            <section className="flex flex-col gap-4">
                <Form action="/motor" method="get" className="flex gap-2">
                    {({ processing }) => (
                        <>
                            <label htmlFor="search-motor" className="sr-only">
                                Cari nomor plat atau nama pelanggan
                            </label>
                            <input
                                id="search-motor"
                                name="q"
                                type="search"
                                defaultValue={search}
                                placeholder="Contoh: B 1234 atau Beat"
                                className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-card px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                            >
                                Cari
                            </button>
                        </>
                    )}
                </Form>

                {search.length > 0 && (
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                        <p className="truncate">
                            Hasil pencarian untuk <span className="font-semibold text-ink">{search}</span>
                        </p>
                        <Link href="/motor" className="shrink-0 font-semibold text-brand hover:underline">
                            Reset
                        </Link>
                    </div>
                )}

                {motorcycles.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-card p-5 text-center shadow-xs">
                        <h2 className="text-base font-bold text-ink">
                            {search.length > 0 ? 'Motor tidak ditemukan' : 'Belum ada data motor'}
                        </h2>
                        <p className="mt-1.5 text-sm text-muted">
                            {search.length > 0
                                ? 'Coba kata kunci lain atau tambahkan motor baru.'
                                : 'Tambahkan pelanggan dan motor pertama untuk mulai mencatat servis.'}
                        </p>
                        <Link
                            href="/motor/tambah"
                            className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                        >
                            Tambah Motor Baru
                        </Link>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-2.5">
                        {motorcycles.map((motorcycle) => (
                            <li key={motorcycle.id}>
                                <Link
                                    href={`/motor/${motorcycle.id}`}
                                    className="block rounded-2xl border border-line bg-card p-4 shadow-xs transition hover:border-brand/40 active:scale-[0.99]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <span className="inline-block rounded-lg bg-slate-bar px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-white">
                                                {motorcycle.plate}
                                            </span>
                                            <p className="mt-2 truncate text-base font-bold text-ink">
                                                {motorcycle.brandModel}
                                            </p>
                                            <p className="mt-0.5 truncate text-sm text-muted">
                                                {motorcycle.customerName} · {motorcycle.customerWhatsapp}
                                            </p>
                                        </div>
                                        <span
                                            aria-hidden="true"
                                            className="mt-1 shrink-0 text-sm font-semibold text-brand"
                                        >
                                            Buka →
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
