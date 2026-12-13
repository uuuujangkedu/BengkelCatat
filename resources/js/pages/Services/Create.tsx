import { useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { formatPlateDisplay } from '@/components/format';
import { LicensePlate } from '@/components/LicensePlate';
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
            title="Catat servis"
            subtitle={`${formatPlateDisplay(motorcycle.plate)} · ${motorcycle.brandModel}`}
            backHref={`/motor/${motorcycle.id}`}
        >
            <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <LicensePlate plate={motorcycle.plate} />
                    <span className="truncate text-sm leading-5 text-ink-secondary">{motorcycle.customerName}</span>
                </div>

                <div className="rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label htmlFor="service_date" className="text-sm leading-5 font-medium text-ink">
                                Tanggal servis
                            </label>
                            <input
                                id="service_date"
                                name="service_date"
                                type="date"
                                required
                                value={data.service_date}
                                onChange={(event) => handleServiceDateChange(event.target.value)}
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base text-ink tabular-nums focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.service_date && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.service_date}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label htmlFor="odometer" className="text-sm leading-5 font-medium text-ink">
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
                                placeholder="18500"
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base text-ink tabular-nums placeholder:font-sans placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.odometer && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.odometer}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label htmlFor="description" className="text-sm leading-5 font-medium text-ink">
                                Pekerjaan servis
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                required
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                placeholder="Ganti oli mesin, cek rem"
                                className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-base leading-6 text-ink placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.description && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.description}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label htmlFor="cost" className="text-sm leading-5 font-medium text-ink">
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
                                placeholder="85000"
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base text-ink tabular-nums placeholder:font-sans placeholder:text-ink-muted focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            {errors.cost && <p className="text-xs leading-4 font-medium text-danger">{errors.cost}</p>}
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor="remind_on" className="text-sm leading-5 font-medium text-ink">
                                    Tanggal pengingat
                                </label>
                                {data.remind_on ? (
                                    <button
                                        type="button"
                                        onClick={handleClearReminder}
                                        className="text-xs leading-4 font-medium text-ink-muted transition-colors duration-150 ease-ui hover:text-ink"
                                    >
                                        Kosongkan
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleResetDefaultReminder}
                                        className="text-xs leading-4 font-medium text-accent transition-colors duration-150 ease-ui hover:underline"
                                    >
                                        Atur +60 hari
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
                                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 font-mono text-base text-ink tabular-nums focus:border-accent focus:bg-card focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                            <p className="text-xs leading-4 text-ink-muted">
                                Default +60 hari dari tanggal servis, boleh dikosongkan
                            </p>
                            {errors.remind_on && (
                                <p className="text-xs leading-4 font-medium text-danger">{errors.remind_on}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-ui hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan catatan servis'}
                        </button>
                    </form>
                </div>
            </section>
        </AppLayout>
    );
}
