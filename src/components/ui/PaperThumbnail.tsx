import { receiptImageUrl } from '../../lib/cloudinary';

interface PaperThumbnailProps {
  /** Receipt image URL (Cloudinary). Without it, a drawing of a paper receipt is shown. */
  src?: string | null;
  /** Alt text for the image */
  alt?: string;
}

/** Small receipt thumbnail (Figma "Kvitt / Paper thumbnail") */
export default function PaperThumbnail({ src, alt = 'Mynd af kvittun' }: PaperThumbnailProps) {
  if (src) {
    return (
      <img
        className="paper-thumb paper-thumb--image"
        src={receiptImageUrl(src, 'thumb')}
        alt={alt}
        loading="lazy"
      />
    );
  }

  return (
    <div className="paper-thumb" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="paper-thumb__line" />
      ))}
    </div>
  );
}
