import { useState } from 'react';
import { AuthDialog } from './AuthDialog';
import { EvidenceUploadForm } from './EvidenceUploadForm';
import { PostStream } from './PostStream';
import { StoriesStrip } from './StoriesStrip';
import { sampleStories, samplePosts } from './sample';
import { usePusherDelta } from './usePusherDelta';
import styles from './Ex0.module.css';

export function Ex0Page() {
  const { posts } = usePusherDelta(samplePosts);
  const [notice, setNotice] = useState('');

  return (
    <div className={styles.page}>
      <div className={styles.row}>
        <h2>#JusticeForHimassTanVuu</h2>
        <AuthDialog />
      </div>
      <StoriesStrip stories={sampleStories} />
      <EvidenceUploadForm onUpload={(data) => setNotice(`Đã nhận "${String(data.get('caption'))}". Upload thật làm ở Ex 1.`)} />
      <p role="status">{notice}</p>
      <PostStream posts={posts} />
    </div>
  );
}
