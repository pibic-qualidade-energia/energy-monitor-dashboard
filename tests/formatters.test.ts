import { describe, expect, it } from "vitest";
import { formatNullableValue, formatVoltage } from "@/utils/formatters";

describe("transformações", () => {
  it("nunca converte null em zero", () => {
    expect(formatNullableValue(null)).toBe("Indisponível");
  });

  it("mantém unidade", () => {
    expect(formatVoltage(220)).toContain("V");
  });
});
