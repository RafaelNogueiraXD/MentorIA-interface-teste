"use client";

import { FormEvent, useState } from "react";
import { normalizeDisciplineCode } from "@/lib/discipline";
import { uploadDocument } from "@/services/api";

interface UploadDocumentProps {
  onUploaded: (disciplineCode: string) => void;
}

export function UploadDocument({ onUploaded }: UploadDocumentProps) {
  const [professor, setProfessor] = useState<string>("");
  const [disciplina, setDisciplina] = useState<string>("");
  const [codigoDisciplina, setCodigoDisciplina] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!file) {
      setErrorMessage("Selecione um arquivo PDF antes de enviar.");
      return;
    }

    const normalizedCode = normalizeDisciplineCode(codigoDisciplina);
    if (!normalizedCode) {
      setErrorMessage("Informe o codigo da disciplina.");
      return;
    }

    try {
      setLoading(true);
      const response = await uploadDocument({
        nomeProfessor: professor.trim(),
        nomeDisciplina: disciplina.trim(),
        codigoDisciplina: normalizedCode,
        arquivo: file,
      });

      setProfessor("");
      setDisciplina("");
      setCodigoDisciplina("");
      setFile(null);
      setSuccessMessage(
        response.status === "already_processed"
          ? "Documento ja processado anteriormente para esta disciplina."
          : "Documento enviado e processado com sucesso.",
      );
      onUploaded(normalizedCode);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erro ao enviar documento.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor="professor" className="text-sm font-medium text-zinc-700">
          Nome do Professor
        </label>
        <input
          id="professor"
          value={professor}
          onChange={(event) => setProfessor(event.target.value)}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-500"
          required
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="disciplina" className="text-sm font-medium text-zinc-700">
          Nome da Disciplina
        </label>
        <input
          id="disciplina"
          value={disciplina}
          onChange={(event) => setDisciplina(event.target.value)}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-500"
          required
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="codigo-disciplina-upload" className="text-sm font-medium text-zinc-700">
          Codigo da Disciplina
        </label>
        <input
          id="codigo-disciplina-upload"
          value={codigoDisciplina}
          onChange={(event) => setCodigoDisciplina(normalizeDisciplineCode(event.target.value))}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm uppercase outline-none transition focus:border-zinc-500"
          placeholder="Ex: COMP101"
          required
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="arquivo" className="text-sm font-medium text-zinc-700">
          Selecionar PDF
        </label>
        <input
          id="arquivo"
          type="file"
          accept="application/pdf"
          onChange={(event) => {
            const selectedFile = event.target.files?.[0] ?? null;
            setFile(selectedFile);
          }}
          className="rounded-md border border-zinc-300 p-2 text-sm"
          required
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Enviando..." : "Enviar Documento"}
        </button>

        {successMessage ? <p className="text-sm text-emerald-700">{successMessage}</p> : null}
        {errorMessage ? <p className="text-sm text-red-700">{errorMessage}</p> : null}
      </div>
    </form>
  );
}
