import { Form } from '@inertiajs/react';

import GuestLayout from '@/layouts/GuestLayout';

export default function Login() {
    return (
        <GuestLayout title="Masuk ke Bengkel" subtitle="Gunakan akun pemilik atau mekanik yang telah dibuat.">
            <Form action="/login" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-sm font-semibold text-ink">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="email"
                                inputMode="email"
                                placeholder="nama@bengkel.id"
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.email && <p className="text-xs font-medium text-red-700">{errors.email}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="password" className="text-sm font-semibold text-ink">
                                Kata Sandi
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi"
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.password && <p className="text-xs font-medium text-red-700">{errors.password}</p>}
                        </div>

                        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-muted">
                            <input
                                type="checkbox"
                                name="remember"
                                value="true"
                                className="h-5 w-5 rounded border-line accent-brand"
                            />
                            <span>Ingat saya di perangkat ini</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </>
                )}
            </Form>
        </GuestLayout>
    );
}
