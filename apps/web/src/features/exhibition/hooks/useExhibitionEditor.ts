import type { Exhibition, NasaImage } from '@orbita/contracts';
import { useState } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useToast } from '../../../shared/ui/Toast';
import { useProposeExhibitionMutation, usePublishExhibitionMutation } from '../api';
import {
  draftFromProposal,
  initialDraft,
  moveId,
  NO_ERRORS,
  orderedIds,
  readDraft,
} from '../lib/draft';

export function useExhibitionEditor(
  collectionId: string,
  images: NasaImage[],
  saved: Exhibition | null,
) {
  const [draft, setDraft] = useState(() => initialDraft(saved));
  const [errors, setErrors] = useState(NO_ERRORS);
  const [propose, proposal] = useProposeExhibitionMutation();
  const [publishExhibition, publication] = usePublishExhibitionMutation();
  const toast = useToast();

  const ids = orderedIds(
    draft.order,
    images.map((image) => image.id),
  );
  const items = ids.map((id) => ({
    image: images.find((image) => image.id === id)!,
    text: draft.texts[id] ?? '',
  }));

  return {
    title: draft.title,
    introduction: draft.introduction,
    aiAssisted: draft.aiAssisted,
    items,
    errors,
    isProposing: proposal.isLoading,
    proposalError: proposal.error ? readApiProblem(proposal.error).message : undefined,
    isPublishing: publication.isLoading,
    setTitle(title: string) {
      setDraft((current) => ({ ...current, title }));
      setErrors((current) => ({ ...current, title: undefined }));
    },
    setIntroduction(introduction: string) {
      setDraft((current) => ({ ...current, introduction }));
      setErrors((current) => ({ ...current, introduction: undefined }));
    },
    setText(imageId: string, text: string) {
      setDraft((current) => ({ ...current, texts: { ...current.texts, [imageId]: text } }));
      setErrors((current) => ({
        ...current,
        texts: { ...current.texts, [imageId]: undefined },
      }));
    },
    move(imageId: string, step: -1 | 1) {
      setDraft((current) => ({ ...current, order: moveId(ids, imageId, step) }));
    },
    async propose() {
      const result = await propose(collectionId);
      if (!result.data) return;

      setDraft(draftFromProposal(result.data));
      setErrors(NO_ERRORS);
    },
    async publish() {
      const read = readDraft(draft, ids);
      if ('errors' in read) {
        setErrors(read.errors);
        toast('Faltan textos para publicar');
        return;
      }

      try {
        await publishExhibition({ collectionId, body: read.request }).unwrap();
        toast(saved ? 'Exhibición actualizada' : 'Exhibición publicada');
      } catch (error) {
        toast(readApiProblem(error).message);
      }
    },
  };
}

export type ExhibitionEditorState = ReturnType<typeof useExhibitionEditor>;
