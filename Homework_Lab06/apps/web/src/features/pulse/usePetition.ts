import { useCallback, useEffect, useState } from 'react';
import { ApiError, getReels, signReel } from '../../lib/api';
import { auth } from '../../lib/firebase';
import { usePusherEvent } from '../../lib/usePusherEvent';
import { SignedSchema, type Reel, type Signed } from '../../types/pulse';

// Danh sách reel + ký petition. Số chữ ký luôn lấy từ server ($inc), không tự cộng ở client.
export function usePetition() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [error, setError] = useState('');
  const [signedIds, setSignedIds] = useState<ReadonlySet<string>>(new Set());
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getReels(controller.signal)
      .then(setReels)
      .catch(() => {
        if (!controller.signal.aborted) setError('Không tải được clip. API đã chạy chưa?');
      });
    return () => controller.abort();
  }, []);

  const applySigned = useCallback(({ reelId, signatures }: Signed) => {
    setReels((prev) => prev.map((reel) => (reel._id === reelId ? { ...reel, signatures } : reel)));
  }, []);
  usePusherEvent('petition', 'signed', SignedSchema, applySigned);

  const sign = useCallback(
    async (reelId: string) => {
      const user = auth?.currentUser;
      if (!user) {
        setNotice('Đăng nhập Google để ký kháng nghị.');
        return false;
      }
      const markSigned = () => setSignedIds((prev) => new Set(prev).add(reelId));
      try {
        applySigned(await signReel(await user.getIdToken(), reelId));
        markSigned();
        setNotice('Đã ghi nhận chữ ký của bạn.');
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          markSigned();
          setNotice('Bạn đã ký clip này rồi, mỗi tài khoản chỉ ký một lần.');
        } else {
          setNotice('Chưa ghi nhận được chữ ký. Thử lại sau.');
        }
        return false;
      }
    },
    [applySigned],
  );

  return { reels, error, signedIds, notice, sign };
}
