"use client";

import { useMemo, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { DisciplineSelector } from "@/components/DisciplineSelector";
import { DocumentList } from "@/components/DocumentList";
import { SummaryPanel } from "@/components/SummaryPanel";
import { UploadDocument } from "@/components/UploadDocument";
import { useDisciplines } from "@/hooks/useDisciplines";
import { normalizeDisciplineCode } from "@/lib/discipline";

export default function Home() {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("");
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const { disciplines, addDiscipline } = useDisciplines();

  const normalizedSelectedDiscipline = useMemo(
    () => normalizeDisciplineCode(selectedDiscipline),
    [selectedDiscipline],
  );

  const handleDocumentUploaded = (disciplineCode: string) => {
    const normalizedCode = normalizeDisciplineCode(disciplineCode);
    if (!normalizedCode) {
      return;
    }

    addDiscipline(normalizedCode);
    setSelectedDiscipline(normalizedCode);
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900">Agente RAG - Interface</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Interface simples para upload, listagem, resumo e chat por disciplina.
        </p>
        <div className="mt-4">
          <DisciplineSelector
            value={selectedDiscipline}
            disciplines={disciplines}
            onChange={(value) => {
              const normalized = normalizeDisciplineCode(value);
              setSelectedDiscipline(normalized);
              if (normalized) {
                addDiscipline(normalized);
              }
            }}
          />
        </div>
      </header>

      <main className="space-y-6">
        <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">Upload de Documento</h2>
          <UploadDocument onUploaded={handleDocumentUploaded} />
        </section>

        <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">
            Documentos da Disciplina
          </h2>
          <DocumentList
            disciplineCode={normalizedSelectedDiscipline}
            refreshKey={refreshKey}
            onDisciplineDiscovered={addDiscipline}
          />
        </section>

        <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">Resumo da Disciplina</h2>
          <SummaryPanel disciplineCode={normalizedSelectedDiscipline} />
        </section>

        <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">Chat</h2>
          <ChatPanel disciplineCode={normalizedSelectedDiscipline} />
        </section>
      </main>
    </div>
  );
}