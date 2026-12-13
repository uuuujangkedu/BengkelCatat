import { Form } from '@inertiajs/react';

import { StatusDot } from '@/components/StatusDot';
import AppLayout from '@/layouts/AppLayout';

interface StaffMember {
    id: number;
    name: string;
    email: string;
    role: 'owner' | 'staff';
    canDelete: boolean;
    hasServices: boolean;
}

interface Props {
    members: StaffMember[];
}

export default function Index({ members }: Props) {
    return (
        <AppLayout title="Kelola staf" subtitle="Akun mekanik dan kasir bengkel">
            <section className="flex flex-col gap-6">
                <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <h2 className="text-base leading-6 font-medium text-ink">Tambah akun mekanik atau kasir</h2>
                    <p className="mt-1 text-sm leading-5 text-ink-secondary">
                        Staf dapat mencari motor, mencatat servis, dan mengirim pengingat tanpa akses kelola akun.
                    </p>

                    <Form action="/staf" method="post" resetOnSuccess className="mt-4 flex flex-col gap-4">
                        {({ errors, processing }) => (
                            <>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="staff-name" className="text-sm leading-5 font-medium text-ink">
                                        Nama lengkap
                                    </label>
                                    <input
                                        id="staff-name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Andi Mekanik"
                                        className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                    />
                                    {errors.name && (
                                        <p className="text-xs leading-4 font-medium text-danger">{errors.name}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label htmlFor="staff-email" className="text-sm leading-5 font-medium text-ink">
                                        Email login
                                    </label>
                                    <input
                                        id="staff-email"
                                        name="email"
                                        type="email"
                                        required
                                        inputMode="email"
                                        placeholder="mekanik@bengkel.id"
                                        className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                    />
                                    {errors.email && (
                                        <p className="text-xs leading-4 font-medium text-danger">{errors.email}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label htmlFor="staff-password" className="text-sm leading-5 font-medium text-ink">
                                        Kata sandi awal
                                    </label>
                                    <input
                                        id="staff-password"
                                        name="password"
                                        type="password"
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                        placeholder="Minimal 8 karakter"
                                        className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                                    />
                                    {errors.password && (
                                        <p className="text-xs leading-4 font-medium text-danger">{errors.password}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Tambah staf'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between">
                        <h2 className="text-sm leading-5 font-medium text-ink">Daftar akun</h2>
                        <span className="font-mono text-xs leading-4 text-ink-muted tabular-nums">
                            {members.length} akun
                        </span>
                    </div>

                    <ul className="flex flex-col gap-2">
                        {members.map((member) => (
                            <li
                                key={member.id}
                                className="rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm leading-5 font-medium text-ink">{member.name}</p>
                                        <p className="truncate font-mono text-xs leading-4 text-ink-muted">
                                            {member.email}
                                        </p>
                                    </div>
                                    <StatusDot
                                        tone={member.role === 'owner' ? 'accent' : 'muted'}
                                        label={member.role === 'owner' ? 'Pemilik' : 'Staf'}
                                    />
                                </div>

                                {member.canDelete && (
                                    <Form action={`/staf/${member.id}`} method="delete" className="mt-3">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-danger/20 bg-danger-soft px-3 text-xs font-medium text-danger transition-[background-color,transform] duration-150 ease-ui hover:bg-danger/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/30 active:scale-[0.98] disabled:opacity-60"
                                            >
                                                {processing ? 'Menghapus...' : 'Hapus akun staf'}
                                            </button>
                                        )}
                                    </Form>
                                )}

                                {member.role === 'staff' && member.hasServices && (
                                    <p className="mt-2 text-xs leading-4 text-ink-muted">
                                        Memiliki riwayat servis, akun dipertahankan
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </AppLayout>
    );
}
