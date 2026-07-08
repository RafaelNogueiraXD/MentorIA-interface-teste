interface DisciplineSelectorProps {
  value: string;
  disciplines: string[];
  onChange: (value: string) => void;
}

export function DisciplineSelector({
  value,
  disciplines,
  onChange,
}: DisciplineSelectorProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor="global-discipline" className="text-sm font-medium text-zinc-700">
        Disciplina Atual
      </label>
      <input
        id="global-discipline"
        list="discipline-options"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ex: COMP101"
        className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-500"
      />
      <datalist id="discipline-options">
        {disciplines.map((discipline) => (
          <option key={discipline} value={discipline} />
        ))}
      </datalist>
    </div>
  );
}
