import type { ReactNode } from 'react';
export interface Column<T> { header: string; render: (row: T) => ReactNode }
// Tableau générique : on décrit les colonnes, il affiche les lignes.
export default function DataTable<T>({ columns, rows, rowKey, empty = 'Aucun résultat.' }: {
  columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; empty?: string;
}) {
  if (rows.length === 0) return <p className="mut" style={{ padding: 12 }}>{empty}</p>;
  return (
    <div className="tw">
      <table>
        <thead><tr>{columns.map((c) => <th key={c.header}>{c.header}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={rowKey(r)}>{columns.map((c) => <td key={c.header}>{c.render(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
