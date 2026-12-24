import type { Draft } from './publishDraft';
import { UploadForm } from './UploadForm';

interface Props {
  onSend: (draft: Draft) => void;
  progress: number | null;
  error: string;
}

// Form → Draft với clientRequestId sinh một lần lúc bấm gửi (A1). Việc gửi, rollback, hàng đợi nằm ở useSocialFeed.
export function UploadComposer({ onSend, progress, error }: Props) {
  function handleUpload(data: FormData) {
    const file = data.get('media');
    if (!(file instanceof File)) return;
    onSend({ clientRequestId: crypto.randomUUID(), caption: String(data.get('caption')), file });
  }

  return (
    <>
      <UploadForm onUpload={handleUpload} />
      {progress !== null && (
        <label>
          Đang tải lên {progress}% <progress value={progress} max={100} />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
