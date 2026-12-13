import { Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const ERROR_COPY: Record<number, { title: string; description: string }> = {
    403: {
        title: 'Akses ditolak',
        description: 'Anda tidak memiliki izin untuk membuka halaman ini.',
    },
    404: {
        title: 'Halaman tidak ditemukan',
        description: 'Data atau halaman yang Anda cari tidak tersedia.',
    },
    419: {
        title: 'Sesi kedaluwarsa',
        description: 'Silakan muat ulang halaman dan coba lagi.',
    },
    500: {
        title: 'Terjadi kesalahan',
        description: 'Maaf, terjadi gangguan pada server. Silakan coba lagi beberapa saat.',
    },
};

export default function Error({ error }: Props) {
    const copy = ERROR_COPY[error.status] ?? {
        title: 'Terjadi kesalahan',
        description: error.message || 'Permintaan tidak dapat diproses saat ini.',
    };

    return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-8 text-ink">
            <main className="w-full max-w-sm rounded-2xl border border-line bg-card p-6 text-center shadow-xs">
                <p className="text-sm font-bold tracking-wider text-brand">{error.status}</p>
                <h1 className="mt-1 text-xl font-bold text-ink">{copy.title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">{copy.description}</p>

                <Link
                    href="/"
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                >
                    Kembali ke Beranda
                </Link>
            </main>
        </div>
    );
}
