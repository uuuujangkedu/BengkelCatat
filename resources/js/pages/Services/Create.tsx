import { useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import AppLayout from '@/layouts/AppLayout';

interface MotorcycleSummary {
    id: number;
    plate: string;
    brandModel: string;
    customerName: string;
}

interface Props {
    motorcycle: MotorcycleSummary;
    defaultServiceDate: string;
    defaultRemindOn: string;
}

function addDays(isoDate: string, days: number): string {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) {
        return '';
    }
    const [year, month, day] = parts;
    const date = new Date(Date.UTC(year, month - 1, day + days));
    return date.toISOString().slice(0, 10);
}

export default function Create({ motorcycle, defaultServiceDate, defaultRemindOn }: Props) {
    const [manualReminder, setManualReminder] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        service_date: defaultServiceDate,
        odometer: '',
        description: '',
        cost: '',
        remind_on: defaultRemindOn,
    });

    function handleServiceDateChange(nextDate: string) {
        setData((prev) => ({
            ...prev,
            service_date: nextDate,
            remind_on: manualReminder ? prev.remind_on : addDays(nextDate, 60),
        }));
    }

    function handleClearReminder() {
        setManualReminder(true);
        setData('remind_on', '');
    }

    function handleResetDefaultReminder() {
        setManualReminder(false);
        setData('remind_on', addDays(data.service_date, 60));
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(`/motor/${motorcycle.id}/servis`);
    }

    return (
        <AppLayout
            title="Catat Servis"
            subtitle={`${motorcycle.plate} · ${motorcycle.brandModel}`}
            backHref={`/motor/${motorcycle.id}`}
        >
            <section className="flex flex-col gap-4">
                <div className="rounded-2xl border border-line bg-card px-4 py-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-block rounded-lg bg-slate-bar px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-white">
                            {motorcycle.plate}
                        </span>
                        <span className="truncate text-xs font-medium text-muted">{motorcycle.customerName}</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-line bg-card p-4 shadow-xs">
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="service_date" className="text-sm font-semibold text-ink">
                                Tanggal Servis
                            </label>
                            <input
                                id="service_date"
                                name="service_date"
                                type="date"
                                required
                                value={data.service_date}
                                onChange={(event) => handleServiceDateChange(event.target.value)}
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.service_date && (
                                <p className="text-xs font-medium text-red-700">{errors.service_date}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="odometer" className="text-sm font-semibold text-ink">
                                Odometer (km)
                            </label>
                            <input
                                id="odometer"
                                name="odometer"
                                type="number"
                                min={0}
                                step={1}
                                required
                                autoFocus
                                inputMode="numeric"
                                value={data.odometer}
                                onChange={(event) => setData('odometer', event.target.value)}
                                placeholder="Contoh: 18500"
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.odometer && <p className="text-xs font-medium text-red-700">{errors.odometer}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="description" className="text-sm font-semibold text-ink">
                                Pekerjaan Servis
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                required
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                placeholder="Contoh: Ganti oli mesin, bersihkan filter udara"
                                className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.description && (
                                <p className="text-xs font-medium text-red-700">{errors.description}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="cost" className="text-sm font-semibold text-ink">
                                Biaya (Rp)
                            </label>
                            <input
                                id="cost"
                                name="cost"
                                type="number"
                                min={0}
                                step={1}
                                required
                                inputMode="numeric"
                                value={data.cost}
                                onChange={(event) => setData('cost', event.target.value)}
                                placeholder="Contoh: 85000"
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:bg-card focus:outline-none"
                            />
                            {errors.cost && <p className="text-xs font-medium text-red-700">{errors.cost}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor="remind_on" className="text-sm font-semibold text-ink">
                                    Tanggal Pengingat
                                </label>
                                {data.remind_on ? (
                                    <button
                                        type="button"
                                        onClick={handleClearReminder}
                                        className="text-xs font-semibold text-muted hover:text-ink"
                                    >
                                        Kosongkan
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleResetDefaultReminder}
                                        className="text-xs font-semibold text-brand hover:underline"
                                    >
                                        Set +60 hari
                                    </button>
                                )}
                            </div>
                            <input
                                id="remind_on"
                                name="remind_on"
                                type="date"
                                value={data.remind_on}
                                onChange={(event) => {
                                    setManualReminder(true);
                                    setData('remind_on', event.target.value);
                                }}
                                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink focus:border-brand focus:bg-card focus:outline-none"
                            />
                            <p className="text-xs text-muted">
                                Default +60 hari dari tanggal servis. Kosongkan jika tidak perlu pengingat.
                            </p>
                            {errors.remind_on && <p className="text-xs font-medium text-red-700">{errors.remind_on}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Catatan Servis'}
                        </button>
                    </form>
                </div>
            </section>
        </AppLayout>
    );
}
