import { createRootMetadata } from "./site-metadata";

describe("createRootMetadata", () => {
  it("does not set a homepage canonical or hreflang that can leak to child pages", () => {
    expect(createRootMetadata().alternates).toBeUndefined();
  });
});
