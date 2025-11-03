import dayjs from '../../lib/dayjs';
import { useState } from 'react';

type Props = { onChange: (from: string, to: string) => void };

const presets = [
  { label: 'Hoy', range: () => [dayjs().startOf('day'), dayjs().endOf('day')] },
  { label: 'Esta semana', range: () => [dayjs().startOf('week'), dayjs().endOf('week')] },
  { label: 'Este mes', range: () => [dayjs().startOf('month'), dayjs().endOf('month')] }
];

export default function DateRangePicker({ onChange }: Props) {
  const [from, setFrom] = useState(dayjs().startOf('day').format('YYYY-MM-DD'));
  const [to, setTo] = useState(dayjs().endOf('day').format('YYYY-MM-DD'));
  return (
    <div className="flex gap-2 items-center">
      <input type="date" value={from} onChange={(e)=>setFrom(e.target.value)} className="border rounded px-2 py-1" />
      <input type="date" value={to} onChange={(e)=>setTo(e.target.value)} className="border rounded px-2 py-1" />
      <button className="px-3 py-1 rounded bg-[var(--brand)] text-white" onClick={()=>onChange(from,to)}>Aplicar</button>
      {presets.map(p => (
        <button key={p.label} className="px-3 py-1 rounded border" onClick={()=>{
          const [f,t] = p.range();
          setFrom(f.format('YYYY-MM-DD'));
          setTo(t.format('YYYY-MM-DD'));
          onChange(f.format('YYYY-MM-DD'), t.format('YYYY-MM-DD'));
        }}>{p.label}</button>
      ))}
    </div>
  );
}
