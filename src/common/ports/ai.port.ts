import type { PortPing } from "./ping";

export interface WriteRequest {
  system?: string;
  prompt: string;
  maxTokens: number;
  /** ST1: the answer must come through this one tool (a forced tool call with a JSON schema); the text returned is the tool's input as JSON. */
  tool?: { name: string; description: string; schema: Record<string, unknown> };
}
export interface WriteResult {
  text: string;
  model: string;
}

/** AI writing (Anthropic). Never answered by a stand-in in production: the env check refuses PROVIDERS=standin there. */
export abstract class AiWritingPort {
  abstract write(input: WriteRequest): Promise<WriteResult>;
  /** FB4: one cheap authenticated read. Answers ok, or the provider's error; a stand-in answers "stand-in". Never carries a secret. */
  abstract ping(): Promise<PortPing>;
}
