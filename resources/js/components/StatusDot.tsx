interface StatusDotProps {
    tone: 'danger' | 'accent' | 'positive' | 'muted';
    label: string;
}

const DOT_TONES: Record<StatusDotProps['tone'], string> = {
    danger: 'bg-danger',
    accent: 'bg-accent',
    positive: 'bg-positive',
    muted: 'bg-ink-muted',
};

const TEXT_TONES: Record<StatusDotProps['tone'], string> = {
    danger: 'text-danger',
    accent: 'text-accent',
    positive: 'text-positive',
    muted: 'text-ink-muted',
};

export function StatusDot({ tone, label }: StatusDotProps) {
    return (
        <span className={`inline-flex items-center gap-2 text-xs leading-4 font-medium ${TEXT_TONES[tone]}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_TONES[tone]}`} />
            <span>{label}</span>
        </span>
    );
}
