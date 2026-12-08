import { describe, expect, it } from "vitest";

import { dotted, formatLength, formatMonth, formatPeriod, monthIndex } from "./months";

const m = monthIndex;

describe("months", () => {
  it("counts months so that they can be subtracted", () => {
    expect(m("2025-06") - m("2024-05")).toBe(13);
    expect(m("2025-01") - m("2024-12")).toBe(1);
  });

  it("prints the date column's form", () => {
    expect(dotted(m("2025-08"))).toBe("2025.08");
    expect(dotted(m("2022-12"))).toBe("2022.12");
  });

  it("prints a month in each language", () => {
    expect(formatMonth(m("2027-04"), "en")).toBe("Apr 2027");
    expect(formatMonth(m("2027-04"), "ja")).toBe("2027年4月");
  });

  it("prints a period, shorter when it stays within a year", () => {
    expect(formatPeriod(m("2025-06"), m("2025-08"), "en")).toBe("Jun – Aug 2025");
    expect(formatPeriod(m("2024-05"), m("2025-06"), "en")).toBe("May 2024 – Jun 2025");
    expect(formatPeriod(m("2025-06"), m("2025-08"), "ja")).toBe("2025年6月〜8月");
    expect(formatPeriod(m("2024-05"), m("2025-06"), "ja")).toBe("2024年5月〜2025年6月");
    expect(formatPeriod(m("2020-05"), m("2020-05"), "en")).toBe("May 2020");
  });

  it("prints how long, counting the first and the last month", () => {
    expect(formatLength(m("2025-06"), m("2025-08"), "en")).toBe("3 mo");
    expect(formatLength(m("2024-05"), m("2025-06"), "en")).toBe("1 yr 2 mo");
    expect(formatLength(m("2024-01"), m("2025-12"), "en")).toBe("2 yrs");
    expect(formatLength(m("2024-05"), m("2025-06"), "ja")).toBe("1年2か月");
    expect(formatLength(m("2022-07"), m("2022-08"), "ja")).toBe("2か月");
  });
});
