import { formatPlateDisplay } from '@/components/format';

interface LicensePlateProps {
    plate: string;
    size?: 'sm' | 'md';
}

export function LicensePlate({ plate, size = 'sm' }: LicensePlateProps) {
    const formatted = formatPlateDisplay(plate);

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-md bg-plate font-mono font-medium tracking-[0.06em] text-surface tabular-nums ring-1 ring-inset ring-white/25 ${
                size === 'md' ? 'px-3 py-1 text-base leading-6' : 'px-2 py-1 text-xs leading-4'
            }`}
        >
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/35" />
            <span>{formatted}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/35" />
        </span>
    );
}
