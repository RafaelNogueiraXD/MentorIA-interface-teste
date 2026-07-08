"use client";

import { FormEvent, useState } from "react";
import { chat } from "@/services/api";
import { ChatMessage } from "@/types/api";

interface ChatPanelProps {
  disciplineCode: string;
}

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
  };
}

export function ChatPanel({ disciplineCode }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const trimmedQuestion = question.trim();
    if (!disciplineCode) {
      setErrorMessage("Selecione uma disciplina para iniciar o chat.");
      return;
    }
    if (!trimmedQuestion) {
      setErrorMessage("Digite uma pergunta antes de enviar.");
      return;
    }

    const userMessage = createMessage("user", trimmedQuestion);
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");

    try {
      setLoading(true);
      const response = await chat({
        codigo_disciplina: disciplineCode,
        pergunta: trimmedQuestion,
      });

      const assistantMessage = createMessage("assistant", response.resposta);
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erro ao enviar mensagem.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor="chat-discipline-code" className="text-sm font-medium text-zinc-700">
          Codigo da disciplina
        </label>
        <input
          id="chat-discipline-code"
          value={disciplineCode}
          readOnly
          className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm uppercase text-zinc-700"
          placeholder="Selecione no topo"
        />
      </div>

      <div className="max-h-96 min-h-56 space-y-3 overflow-y-auto rounded-md border border-zinc-200 bg-zinc-50 p-3">
        {messages.length === 0 ? (
          <p className="text-sm text-zinc-600">Nenhuma mensagem ainda.</p>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              className={`rounded-md border p-3 ${
                message.role === "user"
                  ? "border-zinc-300 bg-white"
                  : "border-emerald-200 bg-emerald-50"
              }`}
            >
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-600">
                {message.role === "user" ? "Usuario" : "Assistente"}
              </p>
              <p className="whitespace-pre-wrap text-sm text-zinc-800">{message.content}</p>
            </article>
          ))
        )}
      </div>

      {errorMessage ? <p className="text-sm text-red-700">{errorMessage}</p> : null}

      <form onSubmit={handleSendMessage} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 gap-2">
          <label htmlFor="question" className="text-sm font-medium text-zinc-700">
            Pergunta
          </label>
          <input
            id="question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-500"
            placeholder="Digite sua pergunta"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !disciplineCode}
          className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Enviando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}
