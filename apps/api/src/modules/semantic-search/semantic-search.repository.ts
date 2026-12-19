import { Injectable } from '@nestjs/common';
import { Prisma } from '../../database/generated/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { ImageRecord } from '../images/images.service.js';

export interface EmbeddingEntry {
  imageId: string;
  vector: number[];
  model: string;
  contentHash: string;
}

export interface IndexedImage {
  source: ImageRecord['source'];
  sourceId: string;
  imageId: string;
  model: string;
  contentHash: string;
}

export interface Match {
  imageId: string;
  similarity: number | null;
}

export interface Matches {
  matches: Match[];
  total: number;
}

export interface VectorQuery {
  vector: number[];
  model: string;
  minSimilarity: number;
  limit: number;
  offset: number;
}

type MatchRow = Match & { total: number };

/** All the pgvector SQL of the project lives here, always parameterized. */
@Injectable()
export class SemanticSearchRepository {
  constructor(private readonly prisma: PrismaService) {}

  findIndexed(): Promise<IndexedImage[]> {
    return this.prisma.$queryRaw<IndexedImage[]>`
      SELECT i."source"::text AS "source", i."sourceId", e."imageId", e."model", e."contentHash"
      FROM "ImageEmbedding" e
      JOIN "Image" i ON i."id" = e."imageId"`;
  }

  async findByImageId(imageId: string): Promise<{ model: string; contentHash: string } | null> {
    const rows = await this.prisma.$queryRaw<{ model: string; contentHash: string }[]>`
      SELECT "model", "contentHash" FROM "ImageEmbedding" WHERE "imageId" = ${imageId}`;

    return rows[0] ?? null;
  }

  async save(entries: EmbeddingEntry[]): Promise<void> {
    await this.prisma.$transaction(
      entries.map(
        ({ imageId, vector, model, contentHash }) => this.prisma.$executeRaw`
          INSERT INTO "ImageEmbedding" ("imageId", "embedding", "model", "contentHash")
          VALUES (${imageId}, ${toSql(vector)}::vector, ${model}, ${contentHash})
          ON CONFLICT ("imageId") DO UPDATE SET
            "embedding" = EXCLUDED."embedding",
            "model" = EXCLUDED."model",
            "contentHash" = EXCLUDED."contentHash"`,
      ),
    );
  }

  /** Exact search by cosine distance: with a few thousand rows no index is needed. */
  async searchByVector(query: VectorQuery): Promise<Matches> {
    const vector = toSql(query.vector);
    const rows = await this.prisma.$queryRaw<MatchRow[]>`
      SELECT "imageId",
             1 - ("embedding" <=> ${vector}::vector) AS "similarity",
             COUNT(*) OVER()::int AS "total"
      FROM "ImageEmbedding"
      WHERE "model" = ${query.model}
        AND 1 - ("embedding" <=> ${vector}::vector) >= ${query.minSimilarity}
      ORDER BY "embedding" <=> ${vector}::vector, "imageId"
      LIMIT ${query.limit} OFFSET ${query.offset}`;

    return toMatches(rows);
  }

  /** Word search over the same catalog. The texts of NASA are in English. */
  async searchByText(q: string, limit: number, offset: number): Promise<Matches> {
    const rows = await this.prisma.$queryRaw<MatchRow[]>`
      WITH documents AS (
        SELECT i."id", to_tsvector('english',
          concat_ws(' ', i."title", i."description", i."mission",
                    array_to_string(i."keywords", ' '))) AS "document"
        FROM "Image" i
        JOIN "ImageEmbedding" e ON e."imageId" = i."id"
      )
      SELECT d."id" AS "imageId",
             NULL::float8 AS "similarity",
             COUNT(*) OVER()::int AS "total"
      FROM documents d, websearch_to_tsquery('english', ${q}) AS "query"
      WHERE d."document" @@ "query"
      ORDER BY ts_rank(d."document", "query") DESC, d."id"
      LIMIT ${limit} OFFSET ${offset}`;

    return toMatches(rows);
  }

  /** Without a model, counts the whole catalog. */
  async count(model?: string): Promise<number> {
    const filter = model ? Prisma.sql`WHERE "model" = ${model}` : Prisma.empty;
    const rows = await this.prisma.$queryRaw<{ total: number }[]>`
      SELECT COUNT(*)::int AS "total" FROM "ImageEmbedding" ${filter}`;

    return rows[0]?.total ?? 0;
  }

  /** Saved by someone in a collection, but without a vector of this model. */
  async findSavedWithout(model: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ imageId: string }[]>`
      SELECT DISTINCT c."imageId"
      FROM "CollectionItem" c
      LEFT JOIN "ImageEmbedding" e ON e."imageId" = c."imageId" AND e."model" = ${model}
      WHERE e."imageId" IS NULL`;

    return rows.map((row) => row.imageId);
  }
}

function toSql(vector: number[]): string {
  return `[${vector.join(',')}]`;
}

function toMatches(rows: MatchRow[]): Matches {
  return {
    matches: rows.map(({ imageId, similarity }) => ({ imageId, similarity })),
    total: rows[0]?.total ?? 0,
  };
}
