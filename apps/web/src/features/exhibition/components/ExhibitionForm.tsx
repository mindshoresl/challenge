import {
  EXHIBITION_INTRODUCTION_MAX_LENGTH,
  EXHIBITION_TEXT_MAX_LENGTH,
  EXHIBITION_TITLE_MAX_LENGTH,
} from '@orbita/contracts';
import { SafeImage } from '../../../shared/image/SafeImage';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { Textarea } from '../../../shared/ui/Textarea';
import type { ExhibitionEditorState } from '../hooks/useExhibitionEditor';

type ExhibitionFormProps = Pick<
  ExhibitionEditorState,
  | 'title'
  | 'introduction'
  | 'items'
  | 'errors'
  | 'setTitle'
  | 'setIntroduction'
  | 'setText'
  | 'move'
>;

export function ExhibitionForm({
  title,
  introduction,
  items,
  errors,
  setTitle,
  setIntroduction,
  setText,
  move,
}: ExhibitionFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Título"
        value={title}
        maxLength={EXHIBITION_TITLE_MAX_LENGTH}
        error={errors.title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Textarea
        label="Introducción"
        value={introduction}
        maxLength={EXHIBITION_INTRODUCTION_MAX_LENGTH}
        error={errors.introduction}
        onChange={(event) => setIntroduction(event.target.value)}
      />
      <ol className="flex flex-col gap-3">
        {items.map(({ image, text }, index) => (
          <li
            key={image.id}
            className="rounded-panel border-o-line bg-o-surface flex flex-col gap-4 border p-4 sm:flex-row"
          >
            <SafeImage
              src={image.thumbUrl}
              alt=""
              className="rounded-card aspect-square w-24 shrink-0 object-cover sm:w-32"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Textarea
                label={`Texto de «${image.title}»`}
                value={text}
                maxLength={EXHIBITION_TEXT_MAX_LENGTH}
                error={errors.texts[image.id]}
                onChange={(event) => setText(image.id, event.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  disabled={index === 0}
                  aria-label={`Subir «${image.title}»`}
                  onClick={() => move(image.id, -1)}
                >
                  Subir
                </Button>
                <Button
                  variant="secondary"
                  disabled={index === items.length - 1}
                  aria-label={`Bajar «${image.title}»`}
                  onClick={() => move(image.id, 1)}
                >
                  Bajar
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
