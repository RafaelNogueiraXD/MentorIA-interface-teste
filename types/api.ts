export interface UploadDocumentPayload {
  nomeProfessor: string;
  nomeDisciplina: string;
  codigoDisciplina: string;
  arquivo: File;
}

export interface UploadDocumentResponse {
  id: number;
  quantidade_chunks: number;
  collection: string;
  status: "processed" | "already_processed";
}

export interface DocumentItem {
  nomeDocumento: string;
  professor: string;
  disciplina: string;
  codigoDisciplina: string;
  dataUpload: string;
  quantidadeChunks: number;
}

export interface SummaryResponse {
  resumo: string;
}

export interface ChatRequest {
  codigo_disciplina: string;
  pergunta: string;
}

export interface ChatResponse {
  resposta: string;
}

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
}
