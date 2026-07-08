import {
  ChatRequest,
  ChatResponse,
  DocumentItem,
  SummaryResponse,
  UploadDocumentPayload,
  UploadDocumentResponse,
} from "@/types/api";
import { normalizeDisciplineCode } from "@/lib/discipline";

const API_PROXY_BASE_URL = "/api-proxy";
const REQUEST_TIMEOUT_MS = 0;
const RETRY_STATUS_CODES = new Set([500, 502, 503, 504]);
const RETRY_BACKOFF_MS = [1_000, 2_000, 4_000];

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  retryOnServerError?: boolean;
}

function getApiBaseUrl(): string {
  return API_PROXY_BASE_URL;
}

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function request<T>(path: string, init?: RequestOptions): Promise<T> {
  const maxAttempts = init?.retryOnServerError ? RETRY_BACKOFF_MS.length : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeoutMs = init?.timeoutMs ?? REQUEST_TIMEOUT_MS;
    const timeoutId =
      timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetch(`${getApiBaseUrl()}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...(init?.headers ?? {}),
        },
      });

      const payload = await parseResponse(response);

      if (!response.ok) {
        const canRetry =
          Boolean(init?.retryOnServerError) &&
          RETRY_STATUS_CODES.has(response.status) &&
          attempt < maxAttempts - 1;
        if (canRetry) {
          await delay(RETRY_BACKOFF_MS[attempt]);
          continue;
        }

        if (typeof payload === "object" && payload && "detail" in payload) {
          throw new Error(String(payload.detail));
        }
        if (typeof payload === "string") {
          throw new Error(payload);
        }
        throw new Error("Falha na comunicacao com a API.");
      }

      return payload as T;
    } catch (error) {
      const canRetry =
        Boolean(init?.retryOnServerError) && attempt < maxAttempts - 1;
      if (canRetry) {
        await delay(RETRY_BACKOFF_MS[attempt]);
        continue;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("Tempo limite excedido ao aguardar resposta da API.");
      }

      if (error instanceof TypeError && error.message.toLowerCase().includes("failed to fetch")) {
        throw new Error(
          "Falha de rede ao comunicar com a API. Verifique se o backend esta ativo e se NEXT_PUBLIC_API_URL esta correto.",
        );
      }

      throw error;
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }

  throw new Error("Falha na comunicacao com a API.");
}

function normalizeDocument(raw: unknown): DocumentItem {
  const data = (raw ?? {}) as Record<string, unknown>;

  return {
    nomeDocumento: String(
      data.nome_documento ?? data.document_name ?? data.nome ?? data.filename ?? "-",
    ),
    professor: String(data.nome_professor ?? data.professor ?? "-"),
    disciplina: String(data.nome_disciplina ?? data.disciplina ?? "-"),
    codigoDisciplina: String(
      data.codigo_disciplina ?? data.codigo ?? data.discipline_code ?? "-",
    ),
    dataUpload: String(data.created_at ?? data.data_upload ?? data.uploaded_at ?? ""),
    quantidadeChunks: Number(data.quantidade_chunks ?? data.chunks ?? 0),
  };
}

export async function uploadDocument(
  payload: UploadDocumentPayload,
): Promise<UploadDocumentResponse> {
  const formData = new FormData();
  formData.append("arquivo", payload.arquivo);
  formData.append("nome_professor", payload.nomeProfessor);
  formData.append("nome_disciplina", payload.nomeDisciplina);
  formData.append("codigo_disciplina", normalizeDisciplineCode(payload.codigoDisciplina));

  const raw = await request<unknown>("/upload", {
    method: "POST",
    body: formData,
    timeoutMs: 0,
    retryOnServerError: false,
  });

  const data = (raw ?? {}) as Record<string, unknown>;
  return {
    id: Number(data.id ?? 0),
    quantidade_chunks: Number(data.quantidade_chunks ?? 0),
    collection: String(data.collection ?? ""),
    status:
      data.status === "already_processed"
        ? "already_processed"
        : "processed",
  };
}

export async function listDocuments(disciplineCode: string): Promise<DocumentItem[]> {
  const normalizedCode = normalizeDisciplineCode(disciplineCode);
  const raw = await request<unknown>(
    `/documents/${encodeURIComponent(normalizedCode)}`,
    {
      method: "GET",
      cache: "no-store",
      retryOnServerError: true,
    },
  );

  if (Array.isArray(raw)) {
    return raw.map((item) => normalizeDocument(item));
  }

  if (raw && typeof raw === "object" && "documents" in raw) {
    const documents = (raw as { documents?: unknown }).documents;
    if (Array.isArray(documents)) {
      return documents.map((item) => normalizeDocument(item));
    }
  }

  return [];
}

export async function generateSummary(disciplineCode: string): Promise<SummaryResponse> {
  const raw = await request<unknown>("/summary", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ codigo_disciplina: normalizeDisciplineCode(disciplineCode) }),
    timeoutMs: 0,
    retryOnServerError: false,
  });

  if (typeof raw === "string") {
    return { resumo: raw };
  }

  if (raw && typeof raw === "object") {
    const data = raw as Record<string, unknown>;
    return {
      resumo: String(data.resumo ?? data.summary ?? data.resultado ?? ""),
    };
  }

  return { resumo: "" };
}

export async function chat(payload: ChatRequest): Promise<ChatResponse> {
  const raw = await request<unknown>("/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      codigo_disciplina: normalizeDisciplineCode(payload.codigo_disciplina),
      pergunta: payload.pergunta,
    }),
    timeoutMs: 0,
    retryOnServerError: false,
  });

  if (typeof raw === "string") {
    return { resposta: raw };
  }

  if (raw && typeof raw === "object") {
    const data = raw as Record<string, unknown>;
    return {
      resposta: String(data.resposta ?? data.answer ?? data.response ?? ""),
    };
  }

  return { resposta: "" };
}
