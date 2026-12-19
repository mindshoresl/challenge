import { Injectable, Logger } from '@nestjs/common';

type ImageSavedListener = (imageId: string) => Promise<void>;

/**
 * What happens to collections, for whoever wants to react. Publishing never waits for the
 * listeners and never fails because of them. Events are lost if the API restarts, so only
 * use them for work that can be recovered later.
 */
@Injectable()
export class CollectionEvents {
  private readonly listeners: ImageSavedListener[] = [];
  private readonly logger = new Logger(CollectionEvents.name);

  onImageSaved(listener: ImageSavedListener): void {
    this.listeners.push(listener);
  }

  imageSaved(imageId: string): void {
    for (const listener of this.listeners) {
      void listener(imageId).catch((error: unknown) => {
        const reason = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Fallo al reaccionar a la imagen guardada ${imageId}: ${reason}`);
      });
    }
  }
}
