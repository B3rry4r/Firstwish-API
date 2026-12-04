import { AiWritingPort, WriteRequest, WriteResult } from "../ai.port";
import { postJson, ProviderError } from "./http";
import { PING_OK, type PortPing, pingError } from "../ping";

export const ANTHROPIC_BASE_URL = "https://api.anthropic.com";

interface MessagesResponse {
  model: string;
  content: { type: string; text?: string; input?: unknown }[];
}

/** Anthropic Messages API. The model id comes from ANTHROPIC_MODEL. */
export class AnthropicWriting extends AiWritingPort {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly baseUrl = ANTHROPIC_BASE_URL,
  ) {
    super();
  }

  /**
   * FB4, MK3: the check asks the configured model for one short word (max_tokens 5, the smallest answer), so the staff line proves the model writes,
   * not only that the key lists models. On a model error the line says what failed (model not found, key refused, other), never the key. NOT RUN against Anthropic.
   */
  async ping(): Promise<PortPing> {
    try {
      const r = await this.write({ prompt: "Reply with one word: ok", maxTokens: 5 });
      if (!r.text.trim()) return { state: "error", error: `The model ${this.model} answered with no words.` };
      return PING_OK;
    } catch (e) {
      const status = e instanceof ProviderError ? e.status : 0;
      if (status === 404) return { state: "error", error: `Model not found: ${this.model}. Check ANTHROPIC_MODEL.` };
      if (status === 401 || status === 403) return { state: "error", error: `The key was refused (${status}).` };
      return pingError(e, [this.apiKey]);
    }
  }

  async write(input: WriteRequest): Promise<WriteResult> {
    const r = await postJson<MessagesResponse>(
      "anthropic",
      `${this.baseUrl}/v1/messages`,
      { "x-api-key": this.apiKey, "anthropic-version": "2023-06-01" },
      {
        model: this.model,
        max_tokens: input.maxTokens,
        ...(input.system ? { system: input.system } : {}),
        messages: [{ role: "user", content: input.prompt }],
        ...(input.tool
          ? { tools: [{ name: input.tool.name, description: input.tool.description, input_schema: input.tool.schema }], tool_choice: { type: "tool", name: input.tool.name } }
          : {}),
      },
    );
    if (input.tool) {
      const use = r.content.find((c) => c.type === "tool_use" && c.input !== undefined);
      return { text: use ? JSON.stringify(use.input) : "", model: r.model };
    }
    const text = r.content
      .filter((c) => c.type === "text" && typeof c.text === "string")
      .map((c) => c.text)
      .join("");
    return { text, model: r.model };
  }
}
