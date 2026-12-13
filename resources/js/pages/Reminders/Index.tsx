import { Form, Link } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

interface ReminderItem {
    serviceId: number;
    motorcycleId: number;
    plate: string;
    brandModel: string;
    customerName: string;
    customerWhatsapp: string;
    lastServiceDate: string;
    lastDescription: string;
    remindOn: string;
    isOverdue: boolean;
    daysOverdue: number;
    whatsappUrl: string;
}

interface Props {
    reminders: ReminderItem[];
    today: string;
    dueTodayCount: number;
    overdueCount: number;
}

function formatDateId(isoDate: string): string {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) {
        return isoDate;
    }
    const [year, month, day] = parts;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)));
}

export default function Index({ reminders, today, dueTodayCount, overdueCount }: Props) {
    return (
        <AppLayout title="Pengingat Servis" subtitle={`WIB · ${formatDateId(today)}`}>
            <section className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-line bg-card p-3.5 shadow-xs">
                        <p className="text-xs font-medium text-muted">Jatuh Tempo Hari Ini</p>
                        <p className="mt-1 text-2xl font-bold text-ink">{dueTodayCount}</p>
                    </div>
                    <div className="rounded-2xl border border-line bg-card p-3.5 shadow-xs">
                        <p className="text-xs font-medium text-muted">Terlambat</p>
                        <p className={`mt-1 text-2xl font-bold ${overdueCount > 0 ? 'text-red-700' : 'text-ink'}`}>
                            {overdueCount}
                        </p>
                    </div>
                </div>

                {reminders.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-card p-5 shadow-xs">
                        <p className="text-xs font-semibold tracking-wide text-brand uppercase">Semua Terkendali</p>
                        <h2 className="mt-1 text-lg font-bold text-ink">Belum ada pengingat jatuh tempo</h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                            Motor yang jadwal pengingatnya jatuh tempo hari ini atau terlambat akan tampil di sini.
                        </p>

                        <div className="mt-4 flex flex-col gap-2.5">
                            <Link
                                href="/motor"
                                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                            >
                                Cari Motor & Catat Servis
                            </Link>
                            <Link
                                href="/motor/tambah"
                                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition hover:bg-line/40"
                            >
                                Tambah Pelanggan & Motor Baru
                            </Link>
                        </div>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {reminders.map((item) => (
                            <li key={item.serviceId} className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                                <div className="flex items-start justify-between gap-2">
                                    <Link
                                        href={`/motor/${item.motorcycleId}`}
                                        className="inline-block rounded-lg bg-slate-bar px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-white transition hover:opacity-90"
                                    >
                                        {item.plate}
                                    </Link>
                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                            item.isOverdue
                                                ? 'border-red-200 bg-red-50 text-red-800'
                                                : 'border-brand/25 bg-brand-soft text-brand'
                                        }`}
                                    >
                                        {item.isOverdue ? `Terlambat ${item.daysOverdue} hari` : 'Jatuh tempo hari ini'}
                                    </span>
                                </div>

                                <div className="mt-2.5">
                                    <Link
                                        href={`/motor/${item.motorcycleId}`}
                                        className="block text-base font-bold text-ink hover:underline"
                                    >
                                        {item.brandModel}
                                    </Link>
                                    <p className="text-sm text-muted">
                                        {item.customerName} · {item.customerWhatsapp}
                                    </p>
                                    <p className="mt-1.5 text-xs text-muted">
                                        Servis terakhir {formatDateId(item.lastServiceDate)}:{' '}
                                        <span className="text-ink">{item.lastDescription}</span>
                                    </p>
                                </div>

                                <div className="mt-3.5 grid grid-cols-1 gap-2">
                                    <a
                                        href={item.whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                                    >
                                        Kirim Pengingat WhatsApp
                                    </a>

                                    <Form action={`/pengingat/${item.serviceId}/terkirim`} method="post">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-line/40 disabled:opacity-60"
                                            >
                                                {processing ? 'Menyimpan...' : 'Tandai Terkirim'}
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </AppLayout>
    );
}
