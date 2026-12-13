import { Form, Link } from '@inertiajs/react';

import { formatDateId } from '@/components/format';
import { LicensePlate } from '@/components/LicensePlate';
import { StatusDot } from '@/components/StatusDot';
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

export default function Index({ reminders, today, dueTodayCount, overdueCount }: Props) {
    return (
        <AppLayout title="Pengingat servis" subtitle={`${formatDateId(today)} · WIB`}>
            <section className="flex flex-col gap-4">
                <div className="grid grid-cols-2 divide-x divide-line rounded-xl border border-line bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <div className="p-4">
                        <p className="text-xs leading-4 text-ink-muted">Terlambat</p>
                        <p
                            className={`mt-2 font-mono text-[28px] leading-none font-medium tabular-nums ${
                                overdueCount > 0 ? 'text-danger' : 'text-ink'
                            }`}
                        >
                            {overdueCount}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs leading-4 text-ink-muted">Jatuh tempo hari ini</p>
                        <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
                            {dueTodayCount}
                        </p>
                    </div>
                </div>

                {reminders.length === 0 ? (
                    <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                        <h2 className="text-base leading-6 font-medium text-ink">Tidak ada pengingat hari ini</h2>
                        <p className="mt-1 text-sm leading-5 text-ink-secondary">
                            Motor yang jatuh tempo servis hari ini atau sudah melewati jadwal akan tampil di sini.
                        </p>

                        <div className="mt-4 flex flex-col gap-2">
                            <Link
                                href="/motor"
                                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                            >
                                Cari motor dan catat servis
                            </Link>
                            <Link
                                href="/motor/tambah"
                                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-line-strong bg-raised px-4 text-sm font-medium text-ink transition-[background-color,transform] duration-150 ease-ui hover:bg-raised/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                            >
                                Tambah motor baru
                            </Link>
                        </div>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {reminders.map((item) => (
                            <li
                                key={item.serviceId}
                                className="rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <Link
                                        href={`/motor/${item.motorcycleId}`}
                                        className="inline-flex rounded-md transition-opacity duration-150 ease-ui hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                                    >
                                        <LicensePlate plate={item.plate} />
                                    </Link>
                                    <StatusDot
                                        tone={item.isOverdue ? 'danger' : 'accent'}
                                        label={item.isOverdue ? `Terlambat ${item.daysOverdue} hari` : 'Hari ini'}
                                    />
                                </div>

                                <div className="mt-3">
                                    <Link
                                        href={`/motor/${item.motorcycleId}`}
                                        className="block text-base leading-5 font-medium text-ink hover:underline"
                                    >
                                        {item.brandModel}
                                    </Link>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm leading-5 text-ink-secondary">
                                        <span>{item.customerName}</span>
                                        <span aria-hidden="true" className="text-ink-muted">
                                            ·
                                        </span>
                                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                                            {item.customerWhatsapp}
                                        </span>
                                    </p>
                                </div>

                                <div className="mt-3 border-t border-dashed border-line-strong pt-3">
                                    <p className="text-xs leading-4 text-ink-muted">
                                        Servis terakhir {formatDateId(item.lastServiceDate)}
                                    </p>
                                    <p className="mt-1 text-sm leading-5 text-ink-secondary">{item.lastDescription}</p>
                                </div>

                                <div className="mt-4 flex flex-col gap-2">
                                    <a
                                        href={item.whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-surface transition-[background-color,transform] duration-150 ease-ui hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                                    >
                                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />
                                        <span>Kirim pengingat WhatsApp</span>
                                    </a>

                                    <Form action={`/pengingat/${item.serviceId}/terkirim`} method="post">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-line-strong bg-raised px-4 text-sm font-medium text-ink transition-[background-color,transform] duration-150 ease-ui hover:bg-raised/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                                            >
                                                {processing ? 'Menyimpan...' : 'Tandai terkirim'}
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
