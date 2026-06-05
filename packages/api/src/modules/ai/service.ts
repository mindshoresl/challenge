import OpenAI from "openai";

import { env } from "../../shared/env";
import type { SpaceImage } from "../../shared/types";

let client: OpenAI | undefined;
const openaiTimeoutMs = 12_000;

type GenerateTextOptions = {
  appendUnavailableNote?: boolean;
};

export async function generateText(
  system: string,
  prompt: string,
  fallback = "",
  options: GenerateTextOptions = {},
) {
  if (!env.openaiApiKey) {
    return withUnavailableNote(fallback, "configure OPENAI_API_KEY");
  }

  client ??= new OpenAI({
    apiKey: env.openaiApiKey,
    maxRetries: 0,
    timeout: openaiTimeoutMs,
  });

  try {
    const response = await client.responses.create({
      model: env.openaiModel,
      instructions: system,
      input: prompt,
    });

    return response.output_text?.trim() || fallback;
  } catch (error) {
    const status = errorStatus(error);
    const code = errorCode(error);

    console.warn("[openai] request failed", { status, code });

    if (options.appendUnavailableNote === false) {
      return fallback;
    }

    return withUnavailableNote(fallback, unavailableReason(status, code));
  }
}

export async function enrichImage(image: SpaceImage) {
  const fallback = metadataSummary(image);

  return generateText(
    "Você é um curador de ciência espacial. Gere uma descrição em português com contexto histórico, dados curiosos e relevância científica. Não repita apenas a legenda.",
    JSON.stringify(image),
    fallback,
  );
}

export async function compareImages(images: SpaceImage[]) {
  const fallback = metadataComparison(images);

  return generateText(
    "Compare imagens espaciais em português. Destaque diferenças visuais, fonte, data, missão, valor científico e contexto histórico. Seja conciso.",
    JSON.stringify(images),
    fallback,
  );
}

export async function suggestTags(image: SpaceImage) {
  const fallback = fallbackTagsForImage(image);
  const text = await generateText(
    "Sugira até 8 tags curtas em português, separadas por vírgula. Use apenas letras, números, hífen ou espaço. Não explique.",
    JSON.stringify(image),
    fallback.join(", "),
    { appendUnavailableNote: false },
  );
  const tags = parseTags(text);

  return tags.length > 0 ? tags : fallback;
}

export function parseTags(text: string) {
  return Array.from(
    new Set(
      text
        .split(/[,\n;]/)
        .map((tag) => normalizeTag(tag))
        .filter(Boolean),
    ),
  ).slice(0, 8);
}

export function metadataSummary(image: SpaceImage) {
  const details = [image.captured_at, image.rover, image.camera, image.mission].filter(Boolean);
  const context = readableDescription(image.description);
  const parts = [
    "Análise por metadados da NASA",
    `${image.title} é um registro de ${image.source}${details.length ? ` com referência em ${details.join(", ")}` : ""}.`,
    context
      ? `Contexto disponível: ${context}`
      : "A NASA não publicou uma descrição detalhada para este item.",
    "Esta síntese usa apenas os metadados públicos retornados pela NASA.",
  ].filter(Boolean);

  return parts.join("\n\n");
}

export function metadataComparison(images: SpaceImage[]) {
  const titles = unique(images.map((image) => image.title)).join("; ");
  const sources = Array.from(new Set(images.map((image) => image.source))).join(", ");
  const dates = images
    .map((image) => image.captured_at)
    .filter(Boolean)
    .join(", ");

  return [
    "Análise comparativa por metadados da NASA",
    `${images.length} imagens selecionadas: ${titles}.`,
    `Fontes consultadas: ${sources || "NASA"}.`,
    dates ? `Datas: ${dates}.` : undefined,
    "A comparação fica restrita a título, fonte, data e metadados disponíveis.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function fallbackTagsForImage(image: SpaceImage) {
  const tags = ["nasa"];

  for (const value of [image.rover, image.mission, image.camera, image.source]) {
    pushTag(tags, value);
  }

  if ((image.title + image.description).toLowerCase().includes("mars")) {
    pushTag(tags, "marte");
  }

  for (const word of image.title.split(/\s+/)) {
    if (word.length > 4) {
      pushTag(tags, word);
    }
  }

  return tags.slice(0, 8);
}

function pushTag(tags: string[], value?: string | null) {
  const tag = normalizeTag(value ?? "");

  if (tag && !tags.includes(tag)) {
    tags.push(tag);
  }
}

function normalizeTag(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function readableDescription(description: string | null | undefined) {
  const text = description?.replace(/\s+/g, " ").trim();

  if (!text) {
    return undefined;
  }

  return text.length > 420 ? `${text.slice(0, 417).trim()}...` : text;
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function withUnavailableNote(text: string, reason: string) {
  if (!text) {
    return text;
  }

  return `${text}\n\nIA generativa indisponível no momento: ${reason}.`;
}

function unavailableReason(status: unknown, code: unknown) {
  if (code === "insufficient_quota") {
    return "a conta OpenAI não tem cota ou billing ativo";
  }

  if (status === 401) {
    return "a chave OpenAI foi recusada";
  }

  if (status === 404) {
    return `o modelo ${env.openaiModel} não está disponível para esta chave`;
  }

  if (status === 429) {
    return "a OpenAI limitou a requisição";
  }

  return "a OpenAI recusou a requisição";
}

function errorStatus(error: unknown) {
  return typeof error === "object" && error && "status" in error ? error.status : undefined;
}

function errorCode(error: unknown) {
  return typeof error === "object" && error && "code" in error ? error.code : undefined;
}
