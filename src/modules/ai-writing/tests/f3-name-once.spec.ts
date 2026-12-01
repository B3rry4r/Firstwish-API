import { parseLetter, sayOnce } from "../ai-writing.service";

describe("F3 M4: the name appears once in the AI's letter", () => {
  it("joins 'Aisha, Aisha,' into one name, in a fake model answer", () => {
    const fake = JSON.stringify({ paras: ["Aisha, Aisha, you're turning 25.", "You made every year better, Aisha.", "Thank you, Mary Mary-Jane."] });
    expect(parseLetter(fake)).toEqual({ paras: ["Aisha, you're turning 25.", "You made every year better, Aisha.", "Thank you, Mary Mary-Jane."] });
  });
  it("leaves words that only look alike", () => {
    expect(sayOnce("Aisha Aishas, hello. no no, really. Ada, Adaeze.")).toBe("Aisha Aishas, hello. no no, really. Ada, Adaeze.");
    expect(sayOnce("Aisha Aisha")).toBe("Aisha");
  });
});
