"use client";

import { useState } from "react";
import { generateSummary } from "@/services/api";

interface SummaryPanelProps {
  disciplineCode: string;
}

export function SummaryPanel({ disciplineCode }: SummaryPanelProps) {
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [hasGenerated, setHasGenerated] = useState<boolean>(false);

  const handleGenerateSummary = async () => {
    if (!disciplineCode) {
      setErrorMessage("Selecione uma disciplina para gerar o resumo.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      const response = await generateSummary(disciplineCode);
      setSummary(response.resumo);
      setHasGenerated(true);
    } catch (error) {
      setSummary("");
      setHasGenerated(true);
      setErrorMessage(error instanceof Error ? error.message : "Erro ao gerar resumo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-[220px] flex-1 gap-2">
          <label htmlFor="summary-discipline-code" className="text-sm font-medium text-zinc-700">
            Codigo da disciplina
          </label>
          <input
            id="summary-discipline-code"
            value={disciplineCode}
            readOnly
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm uppercase text-zinc-700"
            placeholder="Selecione no topo"
          />
        </div>
        <button
          type="button"
          disabled={loading || !disciplineCode}
          onClick={() => {
            void handleGenerateSummary();
          }}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Gerando..." : "Gerar Resumo"}
        </button>
      </div>

      {errorMessage ? <p className="text-sm text-red-700">{errorMessage}</p> : null}

      {hasGenerated && !loading && !errorMessage && !summary ? (
        <p className="text-sm text-zinc-600">Nenhum resumo retornado para a disciplina selecionada.</p>
      ) : null}

      <textarea
        readOnly
        value={summary}
        placeholder="O resumo sera exibido aqui."
        className="min-h-40 w-full resize-y rounded-md border border-zinc-300 bg-zinc-50 p-3 text-sm text-zinc-800 outline-none"
      />
    </div>
  );
}
