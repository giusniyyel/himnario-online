import { groupByInitial } from "./alphabetical";
import type { HymnListItem } from "./types";

const item = (number: number, displayTitle: string): HymnListItem => ({
  id: String(number),
  collection: "normal",
  number,
  suffix: "",
  slug: String(number),
  displayTitle,
  excerpt: ""
});

describe("groupByInitial", () => {
  it("ignores accents and opening punctuation", () => {
    const groups = groupByInitial([item(1, "¡Cristo Viene!"), item(2, "Él Es"), item(3, "A Ti"), item(4, "Es Jesús")]);

    expect(groups.map((group) => group.letter)).toEqual(["A", "C", "E"]);
    expect(groups[2].items.map((hymn) => hymn.displayTitle)).toEqual(["Él Es", "Es Jesús"]);
  });
});
