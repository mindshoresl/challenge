import { badRequest } from "../../shared/errors";
import type { SearchParams } from "../../shared/types";
import { generateText } from "../ai/service";

const keywordMap: Array<[string[], string]> = [
  [["lua", "moon", "lunar"], "moon"],
  [["sol", "sun", "solar"], "sun"],
  [["marte", "mars", "marciano"], "mars"],
  [["atardecer", "pôr do sol", "sunset"], "sunset mars"],
  [["cratera", "crater", "crateras"], "crater"],
  [["rocha", "rock", "geologia"], "geology rocks"],
  [["galáxia", "galaxy"], "galaxy"],
  [["nebulosa", "nebula"], "nebula"],
];

export async function semanticParams(prompt: string): Promise<SearchParams> {
  const trimmed = prompt.trim();

  if (!trimmed) {
    throw badRequest("semantic search prompt cannot be empty");
  }

  const interpreted = await paramsFromOpenAi(trimmed);
  return hasMeaningfulFilter(interpreted) ? interpreted : paramsFromHeuristics(trimmed);
}

async function paramsFromOpenAi(prompt: string): Promise<SearchParams> {
  const text = await generateText(
    "Você converte buscas naturais sobre imagens espaciais em filtros para a API da NASA. Retorne somente JSON válido com campos opcionais: q, date_from, date_to, rover, camera, mission. Datas usam YYYY-MM-DD.",
    `Consulta: ${prompt}`,
  );

  try {
    return sanitize(JSON.parse(text));
  } catch {
    return {};
  }
}

export function paramsFromHeuristics(prompt: string): SearchParams {
  const normalized = prompt.toLowerCase();
  const params: SearchParams = {};

  for (const rover of ["curiosity", "opportunity", "spirit", "perseverance"]) {
    if (normalized.includes(rover)) {
      params.rover = rover;
      params.mission = rover;
    }
  }

  for (const camera of ["navcam", "mastcam", "mast", "fhaz", "rhaz", "pancam"]) {
    if (normalized.includes(camera)) {
      params.camera = camera;
    }
  }

  for (const [terms, query] of keywordMap) {
    if (terms.some((term) => normalized.includes(term))) {
      params.q = query;
      break;
    }
  }

  const year = normalized.match(/\b(19|20)\d{2}\b/)?.[0];

  if (year) {
    params.date_from = `${year}-01-01`;
    params.date_to = `${year}-12-31`;
  }

  params.q ??= prompt;
  return params;
}

function sanitize(input: unknown): SearchParams {
  if (!input || typeof input !== "object") {
    return {};
  }

  const source = input as Record<string, unknown>;
  const params: SearchParams = {};
  const q = stringValue(source.q);
  const dateFrom = dateValue(source.date_from);
  const dateTo = dateValue(source.date_to);
  const rover = stringValue(source.rover)?.toLowerCase();
  const camera = stringValue(source.camera)?.toLowerCase();
  const mission = stringValue(source.mission)?.toLowerCase();

  if (q) {
    params.q = q;
  }

  if (dateFrom) {
    params.date_from = dateFrom;
  }

  if (dateTo) {
    params.date_to = dateTo;
  }

  if (rover) {
    params.rover = rover;
  }

  if (camera) {
    params.camera = camera;
  }

  if (mission) {
    params.mission = mission;
  }

  return params;
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function dateValue(value: unknown) {
  const text = stringValue(value);
  return text && /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : undefined;
}

function hasMeaningfulFilter(params: SearchParams) {
  return Boolean(params.q || params.rover || params.camera || params.mission);
}
