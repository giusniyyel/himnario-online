import { hymns } from "./data";
import { getSungSections } from "./presentation";

describe("hymn data", () => {
  it("has unique ids", () => {
    expect(new Set(hymns.map((hymn) => hymn.id)).size).toBe(hymns.length);
  });

  it("has a number, a title and non-empty sections in every hymn", () => {
    const broken = hymns.filter(
      (hymn) =>
        hymn.number < 1 ||
        !hymn.displayTitle ||
        hymn.sections.length === 0 ||
        hymn.sections.some((section) => !section.tag || section.lines.length === 0)
    );

    expect(broken.map((hymn) => hymn.id)).toEqual([]);
  });

  it("uses each section tag once per hymn", () => {
    const duplicated = hymns.filter(
      (hymn) => new Set(hymn.sections.map((section) => section.tag)).size !== hymn.sections.length
    );

    expect(duplicated.map((hymn) => hymn.id)).toEqual([]);
  });

  it("never loses a section when following the sung order", () => {
    const lossy = hymns.filter((hymn) => new Set(getSungSections(hymn)).size !== hymn.sections.length);

    expect(lossy.map((hymn) => hymn.id)).toEqual([]);
  });
});
