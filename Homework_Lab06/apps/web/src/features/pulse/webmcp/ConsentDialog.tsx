import { useEffect, useRef, useState } from 'react';
import { setConsentHandler, type ConsentRequest } from './consentBridge';
import styles from './ConsentDialog.module.css';

interface Pending extends ConsentRequest {
  resolve: (value: true) => void;
  reject: (reason: Error) => void;
}

const canceled = () => new Error('Người dùng đã huỷ thao tác');

// Human-in-the-loop cho tool ghi (slide 42: requestUserInteraction). <dialog> gốc mở bằng showModal():
// chặn phía sau, giữ focus, Esc = huỷ. Hiện đúng tool và tham số để người dùng biết mình đang duyệt gì.
export function ConsentDialog() {
  const [pending, setPending] = useState<Pending | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setConsentHandler(
      (request) =>
        new Promise<true>((resolve, reject) => {
          pendingRef.current?.reject(canceled()); // yêu cầu cũ chưa trả lời thì coi như huỷ
          pendingRef.current = { ...request, resolve, reject };
          setPending(pendingRef.current);
        }),
    );
    return () => {
      setConsentHandler(null);
      pendingRef.current?.reject(canceled());
      pendingRef.current = null;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!pending || !dialog) return;
    if (!dialog.open) dialog.showModal();
    cancelRef.current?.focus(); // nút an toàn nhận focus trước
  }, [pending]);

  function settle(approved: boolean) {
    const entry = pendingRef.current;
    if (!entry) return;
    pendingRef.current = null;
    dialogRef.current?.close();
    setPending(null);
    if (approved) entry.resolve(true);
    else entry.reject(canceled());
  }

  if (!pending) return null;
  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="consent-title"
      aria-describedby="consent-reason"
      onCancel={(event) => {
        event.preventDefault();
        settle(false);
      }}
    >
      <h2 id="consent-title">Xác nhận thao tác của agent</h2>
      <p id="consent-reason">{pending.reason}</p>
      <p>
        Tool <code>{pending.tool}</code> sẽ chạy với dữ liệu:
      </p>
      <pre>{JSON.stringify(pending.args, null, 2)}</pre>
      <div className={styles.actions}>
        <button ref={cancelRef} type="button" onClick={() => settle(false)}>
          Huỷ
        </button>
        <button type="button" onClick={() => settle(true)}>
          Đồng ý
        </button>
      </div>
    </dialog>
  );
}
