import { describe, expect, it } from "vitest";
import { formatMoney } from "./formatMoney";

describe("formatMoney", () => {
  it("keeps French amounts in prototype order with a plain space", () => {
    expect(formatMoney(10, "fr")).toBe("10 €");
    expect(formatMoney(12, "fr")).toBe("12 €");
  });

  it("prefixes English amounts", () => {
    expect(formatMoney(10, "en")).toBe("€10");
    expect(formatMoney(12, "en")).toBe("€12");
  });

  it("prints whole euros only", () => {
    expect(formatMoney(10.4, "en")).toBe("€10");
    expect(formatMoney(10.6, "en")).toBe("€11");
  });
});
