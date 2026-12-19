import { MAX_TAGS_PER_IMAGE, TAG_MAX_LENGTH } from '@orbita/contracts';
import { useId } from 'react';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';
import { TagInput } from '../../../shared/ui/TagInput';
import { useImageTags } from '../hooks/useImageTags';
import { TagSuggestions } from './TagSuggestions';

export function ImageTags({ imageId }: { imageId: string }) {
  const {
    tags,
    isError,
    errorMessage,
    retry,
    options,
    add,
    remove,
    suggestions,
    isSuggesting,
    suggestionError,
    requestSuggestions,
    accept,
    dismiss,
  } = useImageTags(imageId);
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-panel border-o-line bg-o-surface/60 flex flex-col gap-4 border p-5 sm:p-6"
    >
      <h2 id={titleId} className="text-lg font-bold">
        Tus tags
      </h2>
      <AsyncContent
        data={tags}
        isError={isError}
        errorMessage={errorMessage}
        onRetry={retry}
        loading={
          <LoadingStatus className="flex flex-wrap gap-2">
            <Skeleton className="h-11 w-24 rounded-full" />
            <Skeleton className="h-11 w-32 rounded-full" />
            <Skeleton className="h-11 w-20 rounded-full" />
          </LoadingStatus>
        }
      >
        {(saved) => (
          <>
            <TagInput
              label="Nuevo tag"
              values={saved.map((tag) => tag.name)}
              options={options}
              maxValues={MAX_TAGS_PER_IMAGE}
              maxLength={TAG_MAX_LENGTH}
              onAdd={add}
              onRemove={remove}
            />
            {saved.length < MAX_TAGS_PER_IMAGE && (
              <TagSuggestions
                suggestions={suggestions}
                isSuggesting={isSuggesting}
                errorMessage={suggestionError}
                onRequest={requestSuggestions}
                onAccept={accept}
                onDismiss={dismiss}
              />
            )}
          </>
        )}
      </AsyncContent>
    </section>
  );
}
