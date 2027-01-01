import type { Cell } from './types';

// NULL becomes an empty field and an empty string becomes "".
const field = (value: Cell) =>
  value === null
    ? ''
    : value === '' || /[",\r\n]/.test(value)
      ? `"${value.replaceAll('"', '""')}"`
      : value;

export function downloadCsv(name: string, columns: string[], rows: Cell[][]) {
  const text = [columns, ...rows]
    .map((r) => r.map(field).join(','))
    .join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
