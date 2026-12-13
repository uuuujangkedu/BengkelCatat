import { Link } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

interface MotorcycleDetail {
    id: number;
    plate: string;
    brandModel: string;
    customerName: string;
    customerWhatsapp: string;
}

interface Props {
    motorcycle: MotorcycleDetail;
}

export default function Show({ motorcycle }: Props) {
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
            </section>
        </AppLayout>
    );
}
