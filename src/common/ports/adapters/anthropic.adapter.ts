import { AiWritingPort, WriteRequest, WriteResult } from "../ai.port";
import { postJson, ProviderError } from "./http";
import { PING_OK, type PortPing, pingError } from "../ping";

export const ANTHROPIC_BASE_URL = "https://api.anthropic.com";

interface MessagesResponse {
  model: string;
  content: { type: string; text?: string; input?: unknown }[];
  stop_reason?: string;
  stop_details?: { category?: string };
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
   * FB4, MK3: the check asks the configured model for one short word (max_tokens 64: the model may think a little first; the answer is one word), so the staff line proves the model writes,
   * not only that the key lists models. On a model error the line says what failed (model not found, key refused, other), never the key. NOT RUN against Anthropic.
   */
  async ping(): Promise<PortPing> {
    try {
      const r = await this.write({ prompt: "Reply with one word: ok", maxTokens: 64, timeoutMs: 15_000, effort: "low" });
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
    const system = [input.system, input.tool ? `Answer only by calling the tool ${input.tool.name} once.` : ""].filter(Boolean).join("\n\n");
    const r = await postJson<MessagesResponse>(
      "anthropic",
      `${this.baseUrl}/v1/messages`,
      { "x-api-key": this.apiKey, "anthropic-version": "2023-06-01" },
      {
        model: this.model,
        max_tokens: input.maxTokens,
        ...(system ? { system } : {}),
        messages: [{ role: "user", content: input.prompt }],
        ...(input.effort ? { output_config: { effort: input.effort } } : {}),
        // newer models answer 400 to a forced tool choice: the model is asked to call the tool, and the answer is checked either way
        ...(input.tool ? { tools: [{ name: input.tool.name, description: input.tool.description, input_schema: input.tool.schema }], tool_choice: { type: "auto" } } : {}),
      },
      input.timeoutMs,
    );
    if (r.stop_reason === "max_tokens") return { text: "", model: r.model, stop: { code: "cut_off" } };
    if (r.stop_reason === "refusal") return { text: "", model: r.model, stop: { code: "model_refused", ...(typeof r.stop_details?.category === "string" ? { detail: r.stop_details.category.slice(0, 40) } : {}) } };
    if (input.tool) {
      const use = r.content.find((c) => c.type === "tool_use" && c.input !== undefined);
      if (use) return { text: JSON.stringify(use.input), model: r.model };
      return { text: oneJsonObject(joinText(r)), model: r.model };
    }
    return { text: joinText(r), model: r.model };
  }
}

const joinText = (r: MessagesResponse): string =>
  r.content
    .filter((c) => c.type === "text" && typeof c.text === "string")
    .map((c) => c.text)
    .join("");

/** The text when it is one JSON object (a fence around it is allowed); else "" so the checker lists the problem and the one retry runs. */
function oneJsonObject(text: string): string {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    const v: unknown = JSON.parse(t);
    return typeof v === "object" && v !== null && !Array.isArray(v) ? t : "";
  } catch {
    return "";
  }
}
