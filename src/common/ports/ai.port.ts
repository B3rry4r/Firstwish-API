import type { PortPing } from "./ping";

export interface WriteRequest {
  system?: string;
  prompt: string;
  maxTokens: number;
  /** ST1: the answer must come through this one tool (a forced tool call with a JSON schema); the text returned is the tool's input as JSON. */
  /** The fetch limit of this call in milliseconds (default 20 s). */
  timeoutMs?: number;
  /** How hard the model thinks before it answers: sent as output_config.effort. */
  effort?: "low" | "medium" | "high";
  tool?: { name: string; description: string; schema: Record<string, unknown> };
}
export interface WriteResult {
  text: string;
  model: string;
  /** The model stopped without a whole answer: it ran out of room ("cut_off") or declined ("model_refused"). `text` is then "". */
  stop?: { code: "cut_off" | "model_refused"; detail?: string };
}

/** AI writing (Anthropic). Never answered by a stand-in in production: the env check refuses PROVIDERS=standin there. */
export abstract class AiWritingPort {
  abstract write(input: WriteRequest): Promise<WriteResult>;
  /** FB4: one cheap authenticated read. Answers ok, or the provider's error; a stand-in answers "stand-in". Never carries a secret. */
  abstract ping(): Promise<PortPing>;
}
