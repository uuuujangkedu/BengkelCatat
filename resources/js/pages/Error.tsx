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
        description: 'Anda tidak memiliki izin untuk membuka halaman ini',
    },
    404: {
        title: 'Halaman tidak ditemukan',
        description: 'Data atau halaman yang Anda cari tidak tersedia',
    },
    419: {
        title: 'Sesi kedaluwarsa',
        description: 'Muat ulang halaman lalu coba kembali',
    },
    500: {
        title: 'Terjadi kesalahan',
        description: 'Terjadi gangguan pada server, silakan coba lagi sebentar lagi',
    },
};

export default function Error({ error }: Props) {
    const copy = ERROR_COPY[error.status] ?? {
        title: 'Terjadi kesalahan',
        description: error.message || 'Permintaan tidak dapat diproses saat ini',
    };

    return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-8 text-ink">
            <main className="w-full max-w-sm rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <p className="font-mono text-xs leading-4 font-medium text-accent tabular-nums">{error.status}</p>
                <h1 className="mt-2 text-xl leading-6 font-medium text-ink">{copy.title}</h1>
                <p className="mt-2 text-sm leading-5 text-ink-secondary">{copy.description}</p>

                <Link
                    href="/"
                    className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ink px-4 text-sm font-medium text-surface transition-[background-color,transform] duration-150 ease-ui hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98]"
                >
                    Kembali ke beranda
                </Link>
            </main>
        </div>
    );
}
