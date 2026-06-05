import { env } from "../../shared/env";
import { externalService } from "../../shared/errors";
import type { SearchParams, SpaceImage } from "../../shared/types";

type LibraryResponse = {
  collection?: {
    items?: LibraryItem[];
  };
};

type LibraryItem = {
  data?: Array<{
    nasa_id?: string;
    title?: string;
    description?: string;
    date_created?: string;
    center?: string;
    keywords?: string[];
  }>;
  links?: Array<{
    href?: string;
    rel?: string;
    render?: string;
  }>;
};

type MarsResponse = {
  photos?: MarsPhoto[];
};

type MarsPhoto = {
  id: number;
  img_src: string;
  earth_date: string;
  camera: {
    name: string;
    full_name?: string;
  };
  rover: {
    name: string;
  };
};

export async function searchNasa(params: SearchParams): Promise<SpaceImage[]> {
  const rover = requestedRover(params);

  if (!rover || !supportsMarsRoverPhotos(rover)) {
    return searchImageLibrary(params);
  }

  try {
    const photos = await searchMarsRoverPhotos(params, rover);
    return photos.length > 0 ? photos : searchImageLibrary(params);
  } catch {
    return searchImageLibrary(params);
  }
}

async function searchMarsRoverPhotos(params: SearchParams, rover: string): Promise<SpaceImage[]> {
  const url = new URL(`https://api.nasa.gov/mars-photos/api/v1/rovers/${rover}/photos`);
  const date = params.date_from ?? params.date_to;

  if (date) {
    url.searchParams.set("earth_date", date);
  } else {
    url.searchParams.set("sol", "1000");
  }

  if (params.camera) {
    url.searchParams.set("camera", params.camera.toLowerCase());
  }

  url.searchParams.set("api_key", env.nasaApiKey);

  const data = await externalJson<MarsResponse>(url, "NASA Mars Rover Photos");

  return (data.photos ?? []).slice(0, 30).map((photo) => {
    const camera = photo.camera.name;
    const rover = photo.rover.name;
    const title = `${rover} ${camera} ${photo.earth_date}`;

    return {
      id: `mars-${photo.id}`,
      nasa_id: String(photo.id),
      title,
      description: `Imagem capturada pelo rover ${rover} usando a câmera ${photo.camera.full_name ?? camera}.`,
      image_url: photo.img_src,
      thumbnail_url: photo.img_src,
      captured_at: photo.earth_date,
      mission: rover,
      rover,
      camera,
      source: "NASA Mars Rover Photos",
      metadata: { ...photo },
    };
  });
}

async function searchImageLibrary(params: SearchParams): Promise<SpaceImage[]> {
  const url = new URL("https://images-api.nasa.gov/search");
  const query = [params.q, params.mission, params.rover, params.camera].filter(Boolean).join(" ");

  url.searchParams.set("q", query || "mars");
  url.searchParams.set("media_type", "image");
  url.searchParams.set("page_size", "30");
  url.searchParams.set("page", String(params.page ?? 1));

  if (params.date_from?.slice(0, 4)) {
    url.searchParams.set("year_start", params.date_from.slice(0, 4));
  }

  if (params.date_to?.slice(0, 4)) {
    url.searchParams.set("year_end", params.date_to.slice(0, 4));
  }

  const data = await externalJson<LibraryResponse>(url, "NASA Image and Video Library");

  return (data.collection?.items ?? []).flatMap((item) => {
    const record = item.data?.[0];
    const imageUrl = imageLink(item);

    if (!record?.nasa_id || !imageUrl) {
      return [];
    }

    const capturedAt = record.date_created?.slice(0, 10) ?? null;

    return [
      {
        id: `library-${record.nasa_id}`,
        nasa_id: record.nasa_id,
        title: record.title ?? "NASA image",
        description: record.description ?? null,
        image_url: imageUrl,
        thumbnail_url: imageUrl,
        captured_at: capturedAt,
        mission: params.mission ?? null,
        rover: params.rover ?? null,
        camera: params.camera ?? null,
        source: "NASA Image and Video Library",
        metadata: {
          ...record,
          links: item.links ?? [],
        },
      },
    ];
  });
}

async function externalJson<T>(url: URL, service: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    const body = await response.text();
    throw externalService(`${service} returned ${response.status}: ${body}`);
  }

  return response.json() as Promise<T>;
}

function imageLink(item: LibraryItem) {
  return item.links?.find((link) => link.rel === "preview" || link.render === "image")?.href;
}

function requestedRover(params: SearchParams) {
  return params.rover?.toLowerCase() ?? roverFromMission(params.mission);
}

function roverFromMission(mission?: string) {
  const normalized = mission?.toLowerCase();

  if (!normalized) {
    return undefined;
  }

  return ["curiosity", "opportunity", "spirit", "perseverance"].find((rover) =>
    normalized.includes(rover),
  );
}

function supportsMarsRoverPhotos(rover: string) {
  return rover === "curiosity" || rover === "opportunity" || rover === "spirit";
}
