import { useCallback, useEffect, useState } from 'react';
import { getAuditLogs, getMyRoles, getPosts, verifyPost } from '../../lib/api';
import { useAuthUser } from '../../lib/useAuthUser';
import type { AuditEntry } from '../../types/moderation';
import type { Post } from '../../types/post';
import styles from './Audit.module.css';

type State = { kind: 'loading' } | { kind: 'denied' } | { kind: 'error'; message: string } | { kind: 'ready'; posts: Post[]; logs: AuditEntry[] };

// A2: trang kiểm duyệt. Quyền do API quyết định (role trong PostgreSQL); web chỉ ẩn/hiện cho dễ dùng.
export function AuditPage() {
  const user = useAuthUser();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const { roles } = await getMyRoles(token);
      if (!roles.includes('moderator')) return setState({ kind: 'denied' });
      const [posts, logs] = await Promise.all([getPosts(), getAuditLogs(token)]);
      setState({ kind: 'ready', posts, logs });
    } catch (err) {
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Không tải được dữ liệu' });
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function verify(postId: string) {
    if (!user) return;
    setBusyId(postId);
    try {
      await verifyPost(await user.getIdToken(), postId, 'Đã đối chiếu nguồn');
      await load();
    } catch (err) {
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Không xác minh được' });
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className={styles.page}>
      <h2>Moderation Audit</h2>
      {!user && <p>Đăng nhập bằng tài khoản moderator để xem nhật ký kiểm duyệt.</p>}
      {user && state.kind === 'loading' && <p role="status">Đang tải…</p>}
      {user && state.kind === 'denied' && (
        <p role="alert">
          Tài khoản này chưa có role moderator. Cấp bằng: <code>npm run rbac:grant -w apps/api -- {user.uid}</code>
        </p>
      )}
      {user && state.kind === 'error' && <p role="alert">{state.message}</p>}
      {user && state.kind === 'ready' && (
        <>
          <section aria-labelledby="pending-posts">
            <h3 id="pending-posts">Bài đăng</h3>
            <ul className={styles.posts}>
              {state.posts.map((post) => (
                <li key={post._id}>
                  <span>
                    <strong>{post.username}</strong>: {post.caption}
                  </span>
                  {post.verifiedBy ? (
                    <span className={styles.badge}>Đã xác minh</span>
                  ) : (
                    <button type="button" onClick={() => void verify(post._id)} disabled={busyId === post._id} aria-label={`Xác minh bài của ${post.username}`}>
                      {busyId === post._id ? 'Đang xác minh…' : 'Xác minh'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="audit-log">
            <h3 id="audit-log">Nhật ký (append-only, PostgreSQL)</h3>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Thời điểm</th>
                  <th scope="col">Người làm</th>
                  <th scope="col">Hành động</th>
                  <th scope="col">Đối tượng</th>
                  <th scope="col">Lý do</th>
                </tr>
              </thead>
              <tbody>
                {state.logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <time dateTime={log.actionTimestamp}>{new Date(log.actionTimestamp).toLocaleString('vi-VN')}</time>
                    </td>
                    <td>{log.actorUid}</td>
                    <td>{log.action}</td>
                    <td>{log.targetId}</td>
                    <td>{log.reason ?? '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {state.logs.length === 0 && <p>Chưa có hành động nào.</p>}
          </section>
        </>
      )}
    </div>
  );
}
