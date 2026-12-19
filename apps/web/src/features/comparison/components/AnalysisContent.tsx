import type { Comparison, NasaImage } from '@orbita/contracts';

interface AnalysisContentProps {
  comparison: Comparison;
  images: NasaImage[];
}

/** Model output is always rendered as plain text. Each observation is labelled by its id. */
export function AnalysisContent({ comparison, images }: AnalysisContentProps) {
  const { overview, similarities, differences, takeaway } = comparison.content;

  return (
    <div className="flex flex-col gap-3">
      <p>{overview}</p>
      <h3 className="font-semibold">Parecidos</h3>
      <ul className="list-disc pl-5">
        {similarities.map((similarity, index) => (
          <li key={index}>{similarity}</li>
        ))}
      </ul>
      <h3 className="font-semibold">Diferencias</h3>
      {differences.map((difference, index) => (
        <section key={index} className="flex flex-col gap-1">
          <h4 className="text-o-muted font-medium">{difference.aspect}</h4>
          <dl className="flex flex-col gap-2">
            {/* In the order of the screen, not in the order the model answered. */}
            {images.map((image) => (
              <div key={image.id}>
                <dt className="text-sm font-medium">{image.title}</dt>
                <dd>
                  {difference.perImage.find((item) => item.imageId === image.id)?.observation}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <h3 className="font-semibold">Conclusión</h3>
      <p>{takeaway}</p>
    </div>
  );
}
