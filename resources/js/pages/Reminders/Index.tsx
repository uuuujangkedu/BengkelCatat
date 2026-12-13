import { Link } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

export default function Index() {
    return (
        <AppLayout title="Pengingat Servis" subtitle="Jatuh tempo hari ini dan terlambat">
            <section className="flex flex-col gap-4">
                <div className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-brand uppercase">Hari Ini · WIB</p>
                    <h2 className="mt-1 text-lg font-bold text-ink">Belum ada pengingat servis</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        Motor yang jatuh tempo servis hari ini atau sudah melewati jadwal akan muncul di sini agar mudah
                        diingatkan lewat WhatsApp.
                    </p>

                    <div className="mt-4 flex flex-col gap-2.5">
                        <Link
                            href="/motor"
                            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99]"
                        >
                            Cari Motor & Catat Servis
                        </Link>
                        <Link
                            href="/motor/tambah"
                            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition hover:bg-line/40 active:scale-[0.99]"
                        >
                            Tambah Pelanggan & Motor Baru
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-line bg-card p-3.5">
                        <p className="text-xs font-medium text-muted">Jatuh Tempo Hari Ini</p>
                        <p className="mt-1 text-2xl font-bold text-ink">0</p>
                    </div>
                    <div className="rounded-2xl border border-line bg-card p-3.5">
                        <p className="text-xs font-medium text-muted">Terlambat</p>
                        <p className="mt-1 text-2xl font-bold text-ink">0</p>
                    </div>
                </div>
            </section>
        </AppLayout>
    );
}
