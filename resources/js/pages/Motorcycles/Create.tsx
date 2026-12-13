import { Form } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Tambah motor" subtitle="Data pelanggan dan kendaraan baru" backHref="/motor">
            <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <Form action="/motor" method="post" className="flex flex-col gap-4">
                    {({ errors, processing }) => (
                        <>
                            <div className="flex flex-col gap-1">
                                <label htmlFor="plate" className="text-sm leading-5 font-medium text-ink">
                                    Nomor plat
                                </label>
                                <input
                                    id="plate"
                                    name="plate"
                                    type="text"
                                    required
                                    autoFocus
                                    autoCapitalize="characters"
                                    placeholder="B 1234 ABC"
                                    className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                />
                                <p className="text-xs leading-4 text-ink-muted">
                                    Otomatis dirapikan tanpa spasi (B1234ABC)
                                </p>
                                {errors.plate && (
                                    <p className="text-xs leading-4 font-medium text-danger">{errors.plate}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1">
                                <label htmlFor="brand_model" className="text-sm leading-5 font-medium text-ink">
                                    Merek dan tipe motor
                                </label>
                                <input
                                    id="brand_model"
                                    name="brand_model"
                                    type="text"
                                    required
                                    placeholder="Honda Beat Street"
                                    className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                />
                                {errors.brand_model && (
                                    <p className="text-xs leading-4 font-medium text-danger">{errors.brand_model}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1">
                                <label htmlFor="customer_name" className="text-sm leading-5 font-medium text-ink">
                                    Nama pelanggan
                                </label>
                                <input
                                    id="customer_name"
                                    name="customer_name"
                                    type="text"
                                    required
                                    placeholder="Nama pemilik motor"
                                    className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                />
                                {errors.customer_name && (
                                    <p className="text-xs leading-4 font-medium text-danger">{errors.customer_name}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1">
                                <label htmlFor="whatsapp" className="text-sm leading-5 font-medium text-ink">
                                    Nomor WhatsApp
                                </label>
                                <input
                                    id="whatsapp"
                                    name="whatsapp"
                                    type="tel"
                                    required
                                    inputMode="tel"
                                    placeholder="081234567890"
                                    className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base text-ink tabular-nums placeholder:font-sans placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                />
                                <p className="text-xs leading-4 text-ink-muted">Disimpan dalam format 62xxxxxxxxxx</p>
                                {errors.whatsapp && (
                                    <p className="text-xs leading-4 font-medium text-danger">{errors.whatsapp}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan motor'}
                            </button>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
