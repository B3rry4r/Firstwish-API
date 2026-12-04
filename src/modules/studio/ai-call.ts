import type { AiWritingPort, WriteRequest } from "../../common/ports/ai.port";

/**
 * The one way an answer is asked of the AI port and checked: the call, then the caller's own check of the text. A throw (a timeout, a
 * provider error) or an answer the check refuses gives `value: null` and the failure; nothing here writes a row or spends anything.
 * Studio AI and the sender's writing both use it. The caller runs it outside any database transaction (the port holds its own time limit).
 */
export async function askAi<T>(
  ai: AiWritingPort,
  req: WriteRequest,
  parse: (text: string) => T | null,
): Promise<{ value: T | null; model: string; failure: unknown }> {
  try {
    const r = await ai.write(req);
    return { value: parse(r.text), model: r.model, failure: null };
  } catch (failure) {
    return { value: null, model: "", failure };
  }
}

/** What a check of an answer says: the answer, or the problems that make it refused (in words, for the next ask). */
export type Checked<T> = { value: T } | { problems: Problem[] };

/**
 * One thing wrong with an answer. `code` is only a field path and a fixed phrase (for example "scenes.cover.added[0].x missing"): it is
 * what the log and the request row keep, so it never holds a word the model or the creator wrote. `hint` is what the model is told on the retry.
 */
export interface Problem {
  code: string;
  hint: string;
}

/**
 * ST1 (SA1b): like askAi, but the caller's check names what is wrong, and a refused answer is asked for once more with those problems
 * listed. A throw (a timeout, a provider error) is not asked again. `attempts` is how many calls went out; `problems` the last refusal.
 */
export async function askAiChecked<T>(
  ai: AiWritingPort,
  req: WriteRequest,
  check: (text: string) => Checked<T>,
): Promise<{ value: T | null; model: string; failure: unknown; problems: Problem[]; attempts: number; elapsedMs: number[] }> {
  let prompt = req.prompt;
  let problems: Problem[] = [];
  let model = "";
  const elapsedMs: number[] = [];
  for (let attempts = 1; attempts <= 2; attempts++) {
    const began = performance.now();
    try {
      const r = await ai.write({ ...req, prompt });
      elapsedMs.push(performance.now() - began);
      model = r.model;
      // the model ran out of room or declined: a second ask would only repeat it
      if (r.stop) return { value: null, model, failure: null, problems: [{ code: r.stop.code + (r.stop.detail ? ` (${r.stop.detail})` : ""), hint: r.stop.code }], attempts, elapsedMs };
      const c = check(r.text);
      if ("value" in c) return { value: c.value, model, failure: null, problems: [], attempts, elapsedMs };
      problems = c.problems;
    } catch (failure) {
      elapsedMs.push(performance.now() - began);
      return { value: null, model, failure, problems: [], attempts, elapsedMs };
    }
    prompt = `${req.prompt}\n\nYour last answer was refused. Fix these problems and answer again through the tool:\n${problems.map((p) => `- ${p.hint}`).join("\n")}`;
  }
  return { value: null, model, failure: null, problems, attempts: 2, elapsedMs };
}
