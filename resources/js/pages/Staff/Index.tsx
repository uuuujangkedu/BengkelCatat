import { Form } from '@inertiajs/react';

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
        <AppLayout title="Kelola Staf" subtitle="Tambah atau hapus akun mekanik & kasir">
            <section className="flex flex-col gap-4">
                <div className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                    <h2 className="text-base font-bold text-ink">Tambah Akun Mekanik / Kasir</h2>
                    <p className="mt-1 text-xs text-muted">
                        Staf dapat mencari motor, mencatat servis, dan mengirim pengingat, tetapi tidak dapat mengelola
                        akun staf.
                    </p>

                    <Form action="/staf" method="post" resetOnSuccess className="mt-4 flex flex-col gap-3.5">
                        {({ errors, processing }) => (
                            <>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="staff-name" className="text-sm font-semibold text-ink">
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="staff-name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Contoh: Andi Mekanik"
                                        className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                    />
                                    {errors.name && <p className="text-xs font-medium text-red-700">{errors.name}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="staff-email" className="text-sm font-semibold text-ink">
                                        Email Login
                                    </label>
                                    <input
                                        id="staff-email"
                                        name="email"
                                        type="email"
                                        required
                                        inputMode="email"
                                        placeholder="mekanik@bengkel.id"
                                        className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                    />
                                    {errors.email && <p className="text-xs font-medium text-red-700">{errors.email}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="staff-password" className="text-sm font-semibold text-ink">
                                        Kata Sandi Awal
                                    </label>
                                    <input
                                        id="staff-password"
                                        name="password"
                                        type="password"
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                        placeholder="Minimal 8 karakter"
                                        className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                                    />
                                    {errors.password && (
                                        <p className="text-xs font-medium text-red-700">{errors.password}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Tambah Staf'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>

                <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold tracking-wide text-ink uppercase">Daftar Akun Bengkel</h2>
                        <span className="text-xs font-medium text-muted">{members.length} akun</span>
                    </div>

                    <ul className="flex flex-col gap-2.5">
                        {members.map((member) => (
                            <li key={member.id} className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-ink">{member.name}</p>
                                        <p className="truncate text-xs text-muted">{member.email}</p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                            member.role === 'owner'
                                                ? 'border-brand/25 bg-brand-soft text-brand'
                                                : 'border-line bg-surface text-muted'
                                        }`}
                                    >
                                        {member.role === 'owner' ? 'Pemilik' : 'Mekanik/Staf'}
                                    </span>
                                </div>

                                {member.canDelete && (
                                    <Form action={`/staf/${member.id}`} method="delete" className="mt-3">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-60"
                                            >
                                                {processing ? 'Menghapus...' : 'Hapus Akun Staf'}
                                            </button>
                                        )}
                                    </Form>
                                )}

                                {member.role === 'staff' && member.hasServices && (
                                    <p className="mt-2.5 text-xs text-muted">
                                        Memiliki riwayat servis (tidak dapat dihapus).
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
