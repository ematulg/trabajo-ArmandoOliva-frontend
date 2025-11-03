import { useMemo, useState } from 'react';
import { Button } from '../ui/Button';

type Column<T> = { key: keyof T; header: string; render?: (row: T) => JSX.Element };
type Props<T> = { data: T[]; columns: Column<T>[]; pageSize?: number };

export default function DataTable<T extends object>({ data, columns, pageSize = 10 }: Props<T>) {
  const rows = useMemo(() => data, [data]);
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const slice = rows.slice((page-1)*pageSize, page*pageSize);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={()=>alert('Exportar CSV próximamente')}>Exportar CSV</Button>
        <Button variant="outline" size="sm" onClick={()=>alert('Exportar Excel próximamente')}>Exportar Excel</Button>
        <Button variant="outline" size="sm" onClick={()=>alert('Exportar PDF próximamente')}>Exportar PDF</Button>
      </div>
      <div className="overflow-x-auto border rounded-xl bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              {columns.map((c) => (
                <th key={String(c.key)} className="px-3 py-2 text-left font-medium">{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row, i) => (
              <tr key={i} className="border-t">
                {columns.map((c) => (
                  <td key={String(c.key)} className="px-3 py-2">
                    {c.render ? c.render(row) : String(row[c.key])}
                  </td>
                ))}
              </tr>
            ))}
            {slice.length === 0 && (
              <tr><td className="px-3 py-6 text-center text-slate-500" colSpan={columns.length}>Sin datos</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-2">
        <span className="text-sm text-slate-600">Página {page} de {totalPages}</span>
        <Button variant="outline" size="sm" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>Anterior</Button>
        <Button variant="outline" size="sm" onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}>Siguiente</Button>
      </div>
    </div>
  );
}
