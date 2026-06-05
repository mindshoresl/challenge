import { describe, expect, it } from "vitest";

import { metadataComparison, metadataSummary, parseTags } from "../../src/modules/ai/service";
import type { SpaceImage } from "../../src/shared/types";

describe("parseTags", () => {
  it("normalizes comma separated tags", () => {
    expect(parseTags("Marte, NASA, Geologia Marciana")).toEqual([
      "marte",
      "nasa",
      "geologia marciana",
    ]);
  });
});

describe("metadata fallback", () => {
  const image: SpaceImage = {
    id: "image-1",
    nasa_id: "nasa-1",
    title: "Mars Celebration",
    description: "A public NASA event about Mars exploration.",
    image_url: "https://example.com/image.jpg",
    thumbnail_url: "https://example.com/thumb.jpg",
    captured_at: "2019-05-31",
    mission: "Mars",
    rover: null,
    camera: null,
    source: "NASA Image and Video Library",
    metadata: {},
  };

  it("builds a readable enrichment fallback", () => {
    expect(metadataSummary(image)).toContain("Análise por metadados da NASA");
    expect(metadataSummary(image)).toContain("Mars Celebration");
    expect(metadataSummary(image)).not.toContain("Resumo local");
  });

  it("builds a readable comparison fallback", () => {
    expect(
      metadataComparison([image, { ...image, id: "image-2", title: "Curiosity Wheel" }]),
    ).toContain("Análise comparativa por metadados da NASA");
  });
});
