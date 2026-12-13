import { Link } from '@inertiajs/react';

import { formatDateId, formatKm, formatPlateDisplay, formatRupiah } from '@/components/format';
import { LicensePlate } from '@/components/LicensePlate';
import { StatusDot } from '@/components/StatusDot';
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

function reminderStatus(service: ServiceHistoryItem): { tone: 'positive' | 'muted' | 'accent'; label: string } | null {
    if (!service.remindOn) {
        return null;
    }
    if (service.remindedAt) {
        return {
            tone: 'positive',
            label: `Diingatkan · ${formatDateId(service.remindOn)}`,
        };
    }
    if (service.reminderClosedAt) {
        return {
            tone: 'muted',
            label: 'Pengingat ditutup',
        };
    }
    return {
        tone: 'accent',
        label: `Pengingat ${formatDateId(service.remindOn)}`,
    };
}

export default function Show({ motorcycle, services }: Props) {
    return (
        <AppLayout title={formatPlateDisplay(motorcycle.plate)} subtitle={motorcycle.brandModel} backHref="/motor">
            <section className="flex flex-col gap-6">
                <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <LicensePlate plate={motorcycle.plate} size="md" />

                    <dl className="mt-4 divide-y divide-line text-sm leading-5">
                        <div className="flex items-baseline justify-between gap-4 py-2">
                            <dt className="text-ink-muted">Motor</dt>
                            <dd className="text-right font-medium text-ink">{motorcycle.brandModel}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4 py-2">
                            <dt className="text-ink-muted">Pelanggan</dt>
                            <dd className="text-right font-medium text-ink">{motorcycle.customerName}</dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4 py-2">
                            <dt className="text-ink-muted">WhatsApp</dt>
                            <dd className="text-right font-mono text-xs font-medium text-ink tabular-nums">
                                {motorcycle.customerWhatsapp}
                            </dd>
                        </div>
                    </dl>

                    <Link
                        href={`/motor/${motorcycle.id}/servis/tambah`}
                        className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                    >
                        Catat servis baru
                    </Link>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between">
                        <h2 className="text-sm leading-5 font-medium text-ink">Riwayat servis</h2>
                        <span className="font-mono text-xs leading-4 text-ink-muted tabular-nums">
                            {services.length} catatan
                        </span>
                    </div>

                    {services.length === 0 ? (
                        <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <p className="text-sm leading-5 font-medium text-ink">Belum ada riwayat servis</p>
                            <p className="mt-1 text-sm leading-5 text-ink-secondary">
                                Catat servis pertama motor ini lewat tombol di atas
                            </p>
                        </div>
                    ) : (
                        <ul className="flex flex-col gap-3">
                            {services.map((service) => {
                                const status = reminderStatus(service);
                                return (
                                    <li
                                        key={service.id}
                                        className="rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                                    >
                                        <div className="flex items-baseline justify-between gap-3">
                                            <p className="text-sm leading-5 font-medium text-ink">
                                                {formatDateId(service.serviceDate)}
                                            </p>
                                            <p className="shrink-0 font-mono text-sm leading-5 font-medium text-ink tabular-nums">
                                                {formatRupiah(service.cost)}
                                            </p>
                                        </div>

                                        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs leading-4 text-ink-muted">
                                            <span className="font-mono tabular-nums">{formatKm(service.odometer)}</span>
                                            <span aria-hidden="true">·</span>
                                            <span>{service.recordedBy}</span>
                                        </p>

                                        <p className="mt-3 border-t border-dashed border-line-strong pt-3 text-sm leading-5 text-ink-secondary">
                                            {service.description}
                                        </p>

                                        {status && (
                                            <div className="mt-3">
                                                <StatusDot tone={status.tone} label={status.label} />
                                            </div>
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
