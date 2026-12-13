const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

type Precision = 'year' | 'month';

function formatDate(iso: string, precision: Precision): string {
  const [year, month] = iso.split('-').map(Number);
  return precision === 'month' ? `${MONTHS[(month ?? 1) - 1] ?? ''} ${year}` : String(year);
}

/** "2020 – 2021", "Febrero 2026 – Junio 2026" o "2024 – Actualidad". */
export function formatPeriod(start: string, end: string | null, precision: Precision): string {
  const from = formatDate(start, precision);
  const to = end ? formatDate(end, precision) : 'Actualidad';
  return from === to ? from : `${from} – ${to}`;
}
