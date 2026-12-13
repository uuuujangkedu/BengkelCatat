export function formatPlateDisplay(plate: string): string {
    const clean = plate.trim().toUpperCase().replace(/\s+/g, '');
    const match = clean.match(/^([A-Z]{1,2})(\d{1,4})([A-Z]{0,3})$/);

    if (!match) {
        return clean;
    }

    return [match[1], match[2], match[3]].filter(Boolean).join(' ');
}

export function formatDateId(isoDate: string): string {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) {
        return isoDate;
    }

    const [year, month, day] = parts;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatRupiah(amount: number): string {
    return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export function formatKm(odometer: number): string {
    return `${new Intl.NumberFormat('id-ID').format(odometer)} km`;
}
