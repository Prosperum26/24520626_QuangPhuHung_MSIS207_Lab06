import { NavLink, Route, Routes } from 'react-router';

// Route theo Homework_Lab06/README.md: HW1 /feed, HW3 /streak, capstone / và /pulse/*, A2 /admin/*, A4 /agent-console.
const sections = [
  { path: '/feed', label: 'Evidence Feed (HW1, A1)' },
  { path: '/streak', label: 'Man Dan FC Tracker (HW3)' },
  { path: '/pulse/reels', label: 'Track A · Reels & Petition (Capstone)' },
  { path: '/admin/audit', label: 'Moderation Audit (A2)' },
  { path: '/agent-console', label: 'Agent Console (A4)' },
] as const;

function Hub() {
  return (
    <nav aria-label="Các phần của S3T Pulse">
      <ul>
        {sections.map((s) => (
          <li key={s.path}>
            <NavLink to={s.path}>{s.label}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Pending({ title }: { title: string }) {
  return <p>{title}: chưa làm.</p>;
}

export default function App() {
  return (
    <>
      <header>
        <h1>S3T Pulse</h1>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Hub />} />
          {sections.map((s) => (
            <Route key={s.path} path={s.path} element={<Pending title={s.label} />} />
          ))}
        </Routes>
      </main>
    </>
  );
}
