import { parseLetter, sayOnce } from "../ai-writing.service";

describe("F3 M4: the wish's name appears once in the AI's letter", () => {
  it("joins 'Aisha, Aisha,' into one name, in a fake model answer", () => {
    const fake = JSON.stringify({ paras: ["Aisha, Aisha, you're turning 25.", "You made every year better, Aisha.", "Thank you, Mary Mary-Jane."] });
    expect(parseLetter(fake, "Aisha")).toEqual({ paras: ["Aisha, you're turning 25.", "You made every year better, Aisha.", "Thank you, Mary Mary-Jane."] });
  });
  it("collapses after a greeting and on a later line", () => {
    expect(sayOnce("Dear Aisha Aisha,\nAisha, Aisha, hi", "Aisha")).toBe("Dear Aisha,\nAisha, hi");
  });
  it("leaves every other repeat", () => {
    expect(sayOnce("Happy, Happy day", "Aisha")).toBe("Happy, Happy day");
    expect(sayOnce("Bora Bora", "Aisha")).toBe("Bora Bora");
    expect(sayOnce("Mary Mary", "Mary Mary")).toBe("Mary Mary");
    expect(sayOnce("Aisha Aishas, hello. Ada, Adaeze. Hi, Aisha, Aisha", "Aisha")).toBe("Aisha Aishas, hello. Ada, Adaeze. Hi, Aisha, Aisha");
    expect(sayOnce("Aisha, Aisha", null)).toBe("Aisha, Aisha");
  });
});
