"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDate } from "@/lib/formatters";
import { listDocuments } from "@/services/api";
import { DocumentItem } from "@/types/api";

interface DocumentListProps {
  disciplineCode: string;
  refreshKey: number;
  onDisciplineDiscovered?: (disciplineCode: string) => void;
}

export function DocumentList({
  disciplineCode,
  refreshKey,
  onDisciplineDiscovered,
}: DocumentListProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const fetchDocuments = useCallback(async () => {
    if (!disciplineCode) {
      setErrorMessage("Selecione uma disciplina para buscar documentos.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      const result = await listDocuments(disciplineCode);
      setDocuments(result);
      setHasSearched(true);
      onDisciplineDiscovered?.(disciplineCode);
    } catch (error) {
      setDocuments([]);
      setHasSearched(true);
      setErrorMessage(error instanceof Error ? error.message : "Erro ao buscar documentos.");
    } finally {
      setLoading(false);
    }
  }, [disciplineCode, onDisciplineDiscovered]);

  useEffect(() => {
    if (refreshKey === 0 || !disciplineCode) {
      return;
    }
    void fetchDocuments();
  }, [refreshKey, disciplineCode, fetchDocuments]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-[220px] flex-1 gap-2">
          <label htmlFor="document-discipline-code" className="text-sm font-medium text-zinc-700">
            Codigo da disciplina
          </label>
          <input
            id="document-discipline-code"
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
            void fetchDocuments();
          }}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {errorMessage ? <p className="text-sm text-red-700">{errorMessage}</p> : null}

      {hasSearched && !loading && documents.length === 0 && !errorMessage ? (
        <p className="text-sm text-zinc-600">Nenhum documento encontrado para a disciplina selecionada.</p>
      ) : null}

      {documents.length > 0 ? (
        <div className="overflow-x-auto rounded-md border border-zinc-200">
          <table className="min-w-full divide-y divide-zinc-200 text-sm">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Nome do Documento</th>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Professor</th>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Disciplina</th>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Codigo</th>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Data de Upload</th>
                <th className="px-3 py-2 text-left font-medium text-zinc-700">Quantidade de Chunks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 bg-white">
              {documents.map((document, index) => (
                <tr key={`${document.nomeDocumento}-${index}`}>
                  <td className="px-3 py-2 text-zinc-700">{document.nomeDocumento}</td>
                  <td className="px-3 py-2 text-zinc-700">{document.professor}</td>
                  <td className="px-3 py-2 text-zinc-700">{document.disciplina}</td>
                  <td className="px-3 py-2 font-mono uppercase text-zinc-700">
                    {document.codigoDisciplina}
                  </td>
                  <td className="px-3 py-2 text-zinc-700">{formatDate(document.dataUpload)}</td>
                  <td className="px-3 py-2 text-zinc-700">{document.quantidadeChunks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
