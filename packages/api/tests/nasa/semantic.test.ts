import { describe, expect, it } from "vitest";

import { paramsFromHeuristics } from "../../src/modules/nasa/semantic";

describe("semantic search heuristics", () => {
  it("extracts rover, camera and topic from natural language", () => {
    const params = paramsFromHeuristics("mostre crateras em Marte do rover Curiosity pela Navcam");

    expect(params.rover).toBe("curiosity");
    expect(params.camera).toBe("navcam");
    expect(params.q).toBe("mars");
  });
});
