import type { CreateCollectionRequest } from '@orbita/contracts';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useToast } from '../../../shared/ui/Toast';
import { useAddCollectionItemMutation, useRemoveCollectionItemMutation } from '../api';
import { useCollectionList } from './useCollectionList';

/** The collections offered for an image, and putting it in or taking it out of them. */
export function useCollectionPicker(imageId: string) {
  const list = useCollectionList();
  const [addItem, added] = useAddCollectionItemMutation();
  const [removeItem, removed] = useRemoveCollectionItemMutation();
  const toast = useToast();
  const failure = added.error ?? removed.error;

  /** `name` is given for a collection that is not in the list yet. */
  async function setSaved(collectionId: string, saved: boolean, name?: string) {
    added.reset();
    removed.reset();
    const collection = name ?? list.data?.items.find((item) => item.id === collectionId)?.name;
    try {
      await (saved ? addItem : removeItem)({ collectionId, imageId }).unwrap();
      toast(`${saved ? 'Guardada en' : 'Quitada de'} «${collection ?? 'la colección'}»`);
    } catch (error) {
      toast(readApiProblem(error).message);
    }
  }

  return {
    data: list.data,
    isError: list.isError,
    retry: list.retry,
    saveError: failure ? readApiProblem(failure).message : null,
    setSaved: (collectionId: string, saved: boolean) => void setSaved(collectionId, saved),
    async createAndSave(values: CreateCollectionRequest) {
      const collection = await list.create(values);
      void setSaved(collection.id, true, collection.name);
    },
  };
}
