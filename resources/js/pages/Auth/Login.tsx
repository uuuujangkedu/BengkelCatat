import { Form } from '@inertiajs/react';

import GuestLayout from '@/layouts/GuestLayout';

export default function Login() {
    return (
        <GuestLayout title="Masuk ke catatan bengkel" subtitle="Gunakan akun pemilik atau mekanik yang terdaftar">
            <Form action="/login" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="email" className="text-sm leading-5 font-medium text-ink">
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
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.email && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.email}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label htmlFor="password" className="text-sm leading-5 font-medium text-ink">
                                Kata sandi
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Kata sandi"
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.password && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.password}</p>
                            )}
                        </div>

                        <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm leading-5 text-ink-secondary">
                            <input
                                type="checkbox"
                                name="remember"
                                value="true"
                                className="h-4 w-4 rounded-xs border-line-strong accent-accent"
                            />
                            <span>Ingat saya di perangkat ini</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </>
                )}
            </Form>
        </GuestLayout>
    );
}
