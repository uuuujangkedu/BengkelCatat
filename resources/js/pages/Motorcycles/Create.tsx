import { Form } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Tambah Motor" subtitle="Daftarkan pelanggan dan motor baru" backHref="/motor">
            <div className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                <Form action="/motor" method="post" className="flex flex-col gap-4">
                    {({ errors, processing }) => (
                        <>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="plate" className="text-sm font-semibold text-ink">
                                    Nomor Plat
                                </label>
                                <input
                                    id="plate"
                                    name="plate"
                                    type="text"
                                    required
                                    autoFocus
                                    autoCapitalize="characters"
                                    placeholder="B 1234 ABC"
                                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-base uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                />
                                <p className="text-xs text-muted">
                                    Spasi dan huruf kecil otomatis dirapikan (contoh: B1234ABC).
                                </p>
                                {errors.plate && <p className="text-xs font-medium text-red-700">{errors.plate}</p>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="brand_model" className="text-sm font-semibold text-ink">
                                    Merek & Tipe Motor
                                </label>
                                <input
                                    id="brand_model"
                                    name="brand_model"
                                    type="text"
                                    required
                                    placeholder="Contoh: Honda Beat Street"
                                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                />
                                {errors.brand_model && (
                                    <p className="text-xs font-medium text-red-700">{errors.brand_model}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="customer_name" className="text-sm font-semibold text-ink">
                                    Nama Pelanggan
                                </label>
                                <input
                                    id="customer_name"
                                    name="customer_name"
                                    type="text"
                                    required
                                    placeholder="Nama pemilik motor"
                                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                />
                                {errors.customer_name && (
                                    <p className="text-xs font-medium text-red-700">{errors.customer_name}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="whatsapp" className="text-sm font-semibold text-ink">
                                    Nomor WhatsApp
                                </label>
                                <input
                                    id="whatsapp"
                                    name="whatsapp"
                                    type="tel"
                                    required
                                    inputMode="tel"
                                    placeholder="081234567890"
                                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                />
                                <p className="text-xs text-muted">Otomatis disimpan ke format 62xxxxxxxxxx.</p>
                                {errors.whatsapp && (
                                    <p className="text-xs font-medium text-red-700">{errors.whatsapp}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Motor'}
                            </button>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
