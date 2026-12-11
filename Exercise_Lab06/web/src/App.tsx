import { NavLink, Route, Routes } from 'react-router';
import { Ex0Page } from './ex0-feed-core/Ex0Page';
import { Ex1Page } from './ex1-media-upload/Ex1Page';

const exercises = [
  { path: '/ex0', label: 'Ex 0 · Feed core (Sprint 1)' },
  { path: '/ex1', label: 'Ex 1 · Media upload (Sprint 2)' },
] as const;

function Home() {
  return (
    <ul>
      {exercises.map((ex) => (
        <li key={ex.path}>
          <NavLink to={ex.path}>{ex.label}</NavLink>
        </li>
      ))}
    </ul>
  );
}


export default function App() {
  return (
    <>
      <header>
        <h1>Lab 06 · Exercise</h1>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ex0" element={<Ex0Page />} />
          <Route path="/ex1" element={<Ex1Page />} />
        </Routes>
      </main>
    </>
  );
}
