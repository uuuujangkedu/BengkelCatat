import { Link } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

interface MotorcycleDetail {
    id: number;
    plate: string;
    brandModel: string;
    customerName: string;
    customerWhatsapp: string;
}

interface ServiceHistoryItem {
    id: number;
    serviceDate: string;
    odometer: number;
    description: string;
    cost: number;
    remindOn: string | null;
    remindedAt: string | null;
    reminderClosedAt: string | null;
    recordedBy: string;
}

interface Props {
    motorcycle: MotorcycleDetail;
    services: ServiceHistoryItem[];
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

function formatRupiah(amount: number): string {
    return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

function formatKm(odometer: number): string {
    return `${new Intl.NumberFormat('id-ID').format(odometer)} km`;
}

function reminderBadge(service: ServiceHistoryItem): { label: string; className: string } | null {
    if (!service.remindOn) {
        return null;
    }
    if (service.remindedAt) {
        return {
            label: `Diingatkan (${formatDateId(service.remindOn)})`,
            className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        };
    }
    if (service.reminderClosedAt) {
        return {
            label: 'Pengingat ditutup',
            className: 'bg-surface text-muted border-line',
        };
    }
    return {
        label: `Pengingat ${formatDateId(service.remindOn)}`,
        className: 'bg-brand-soft text-brand border-brand/20',
    };
}

export default function Show({ motorcycle, services }: Props) {
    return (
        <AppLayout title={motorcycle.plate} subtitle={motorcycle.brandModel} backHref="/motor">
            <section className="flex flex-col gap-4">
                <div className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-block rounded-lg bg-slate-bar px-3 py-1 font-mono text-base font-bold tracking-wider text-white">
                            {motorcycle.plate}
                        </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-1 gap-3 text-sm">
                        <div className="border-b border-line pb-2.5">
                            <dt className="text-xs font-medium text-muted">Merek & Tipe</dt>
                            <dd className="mt-0.5 font-semibold text-ink">{motorcycle.brandModel}</dd>
                        </div>
                        <div className="border-b border-line pb-2.5">
                            <dt className="text-xs font-medium text-muted">Pelanggan</dt>
                            <dd className="mt-0.5 font-semibold text-ink">{motorcycle.customerName}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-muted">Nomor WhatsApp</dt>
                            <dd className="mt-0.5 font-mono font-semibold text-ink">{motorcycle.customerWhatsapp}</dd>
                        </div>
                    </dl>

                    <Link
                        href={`/motor/${motorcycle.id}/servis/tambah`}
                        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                    >
                        Catat Servis Baru
                    </Link>
                </div>

                <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold tracking-wide text-ink uppercase">Riwayat Servis</h2>
                        <span className="text-xs font-medium text-muted">{services.length} catatan</span>
                    </div>

                    {services.length === 0 ? (
                        <div className="rounded-2xl border border-line bg-card p-5 text-center shadow-xs">
                            <p className="text-sm font-semibold text-ink">Belum ada riwayat servis</p>
                            <p className="mt-1 text-xs text-muted">
                                Tekan tombol &quot;Catat Servis Baru&quot; di atas untuk mencatat servis pertama motor
                                ini.
                            </p>
                        </div>
                    ) : (
                        <ul className="flex flex-col gap-2.5">
                            {services.map((service) => {
                                const badge = reminderBadge(service);
                                return (
                                    <li
                                        key={service.id}
                                        className="rounded-2xl border border-line bg-card p-4 shadow-xs"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="text-sm font-bold text-ink">
                                                    {formatDateId(service.serviceDate)}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {formatKm(service.odometer)} · {service.recordedBy}
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-sm font-bold text-ink">
                                                {formatRupiah(service.cost)}
                                            </p>
                                        </div>

                                        <p className="mt-2.5 text-sm leading-relaxed text-ink">{service.description}</p>

                                        {badge && (
                                            <span
                                                className={`mt-3 inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                                            >
                                                {badge.label}
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </section>
        </AppLayout>
    );
}
