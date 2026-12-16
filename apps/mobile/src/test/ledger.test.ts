import { describe, it, expect } from "@jest/globals";
import {
  applyChange,
  csv,
  makeDemo,
  money,
  offset,
  total,
} from "@/features/ledger/model";

describe("Catat Duit ledger", () => {
  it("matches the original prototype and handles corrections", () => {
    const data = makeDemo();
    const balance = total(data.records, "in") - total(data.records, "out");
    expect(money(balance)).toBe("Rp5.275.000");
    const { id, date } = data.records[0];
    const changed = applyChange(data, {
      type: "edit",
      value: {
        id,
        date,
        kind: "in",
        category: "Gaji",
        note: "Koreksi",
        amount: 10000,
      },
    });
    expect(total(changed.records, "out")).toBe(3190000);
    expect(total(changed.records, "in")).toBe(8510000);
    expect(changed.records).toHaveLength(data.records.length);
    expect(applyChange(changed, { type: "remove", id }).records).toHaveLength(
      data.records.length - 1,
    );
  });
  it("uses local date boundaries and separates income from expenses", () => {
    expect(offset("2026-01-01", -1)).toEqual("2025-12-31");
    expect(offset("2024-02-28", 1)).toEqual("2024-02-29");
    expect(money(-128000)).toEqual("−Rp128.000");
  });
  it("escapes quotes, separators and spreadsheet formulas in exported text", () => {
    const row = {
      ...makeDemo().records[0],
      note: '=SUM("a",1)',
      category: "@test",
    };
    expect(csv([row])).toContain('"\'@test",35000,"\'=SUM(""a"",1)"');
  });
});
