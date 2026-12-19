import { type NasaImage, ROVER_CAMERAS, ROVER_NAMES } from '@orbita/contracts';

export function roverName({ rover }: Pick<NasaImage, 'rover'>): string | null {
  return rover && ROVER_NAMES[rover];
}

/** The readable name of the camera, or its code when it is not one of the known ones. */
export function cameraName({ rover, camera }: Pick<NasaImage, 'rover' | 'camera'>): string | null {
  if (!rover) return camera;
  return ROVER_CAMERAS[rover].find((item) => item.id === camera)?.name ?? camera;
}
