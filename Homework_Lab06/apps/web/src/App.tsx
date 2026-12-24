import { NavLink, Route, Routes } from 'react-router';
import { AuthButton } from './app/AuthButton';
import { AuditPage } from './features/admin/AuditPage';
import { AgentConsolePage } from './features/agent-console/AgentConsolePage';
import { FeedPage } from './features/feed/FeedPage';
import { HubPage } from './features/pulse/HubPage';
import { ReelsPage } from './features/pulse/ReelsPage';
import { StreakPage } from './features/streak/StreakPage';

// Route theo Homework_Lab06/README.md: HW1 /feed, HW3 /streak, capstone / và /pulse/*, A2 /admin/*, A4 /agent-console.
const sections = [
  { path: '/feed', label: 'Evidence Feed (HW1, A1)' },
  { path: '/streak', label: 'Man Dan FC Tracker (HW3)' },
  { path: '/pulse/reels', label: 'Track A · Reels & Petition (Capstone)' },
  { path: '/admin/audit', label: 'Moderation Audit (A2)' },
  { path: '/agent-console', label: 'Agent Console (A4)' },
] as const;

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Bỏ qua tới nội dung chính
      </a>
      <header className="app-header">
        <h1>S3T Pulse</h1>
        <nav aria-label="Điều hướng chính">
          <ul>
            {sections.map((s) => (
              <li key={s.path}>
                <NavLink to={s.path}>{s.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <AuthButton />
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HubPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/streak" element={<StreakPage />} />
          <Route path="/pulse/reels" element={<ReelsPage />} />
          <Route path="/agent-console" element={<AgentConsolePage />} />
          <Route path="/admin/audit" element={<AuditPage />} />
        </Routes>
      </main>
    </>
  );
}
