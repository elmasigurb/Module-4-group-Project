import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { BackLink, Button, Icon } from '../components/ui';
import { UploadError, uploadReceiptImage } from '../lib/cloudinary';

export default function ScanReceipt() {
  const navigate = useNavigate();
  const cameraInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Uploads the image to Cloudinary, then goes to the review screen with the image URL.
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow choosing the same file again after an error
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const image = await uploadReceiptImage(file);
      navigate('/scan/review', { state: { imageUrl: image.url } });
    } catch (err) {
      setError(err instanceof UploadError ? err.message : 'Eitthvað fór úrskeiðis. Reyndu aftur.');
      setUploading(false);
    }
  }

  return (
    <div className="page">
      <BackLink to="/" title="Skanna kvittun" />

      <div className="split">
        <div className="scan-frame">
          <div className="scan-frame__inner">
            <Icon name="camera" size={28} />
          </div>
          <p className="scan-frame__hint">
            Settu kvittunina
            <br />
            innan rammans
          </p>
        </div>

        <div className="stack">
          {/* Two inputs: one opens the camera on phones, the other the file picker */}
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={handleFile}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*,application/pdf"
            hidden
            onChange={handleFile}
          />
          <Button disabled={uploading} onClick={() => cameraInput.current?.click()}>
            {uploading ? 'Hleð upp mynd…' : 'Taka mynd'}
          </Button>
          <Button
            variant="secondary"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
          >
            Hlaða upp mynd eða PDF
          </Button>

          <p className="form-status" role="status" aria-live="polite">
            {error && <span className="form-status__error">{error}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
