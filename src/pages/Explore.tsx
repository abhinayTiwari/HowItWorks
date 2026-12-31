import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { LessonCard } from '../components/LessonCard';
import { lessons, searchLessons } from '../content/lessons';
import { House } from '../components/House';

export function Explore() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('subject') || 'All subjects';
  const room = params.get('room') || 'All rooms';
  const results = searchLessons(query, category, room);
  const set = (key: string, value: string) => { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); setParams(next, { replace: true }); };
  return <section className="page-section"><div className="eyebrow">FOLLOW YOUR CURIOSITY</div><h1>The everyday, explained.</h1><p className="page-lead">Explore a mechanism, ask a question, or start with a room.</p><div className="explore-search"><Search size={21}/><input aria-label="Search the lesson library" placeholder="Search objects, questions, or components…" value={query} onChange={e => set('q', e.target.value)}/></div><div className="filter-row"><SlidersHorizontal size={18}/><label>Subject<select value={category} onChange={e => set('subject', e.target.value)}>{['All subjects', ...new Set(lessons.map(l => l.category))].map(v => <option key={v}>{v}</option>)}</select></label><label>Room<select value={room} onChange={e => set('room', e.target.value)}>{['All rooms', ...new Set(lessons.map(l => l.room))].map(v => <option key={v}>{v}</option>)}</select></label><span className="result-count" aria-live="polite">{results.length} {results.length === 1 ? 'lesson' : 'lessons'}</span></div>{results.length > 0 ? <div className="lesson-grid">{results.map(lesson => <LessonCard key={lesson.id} lesson={lesson}/>)}</div> : <div className="empty-state"><Search size={32}/><h2>No lesson for that yet.</h2><p>This growing library currently covers refrigerators, toilet flushing, and light switches.</p><button className="button secondary" onClick={() => setParams({})}>Show all lessons</button></div>}</section>;
}

export function HousePage() { return <section className="page-section"><div className="eyebrow">EXPLORE BY ROOM</div><h1>There's more to home.</h1><p className="page-lead">Select a room or reveal a service layer. Then look inside a working mechanism.</p><House/><div className="house-footnote"><h2>One home. Connected ideas.</h2><p>Electricity powers the refrigerator. Heat moves out of the kitchen cabinet. Water pressure refills the bathroom tank. Different systems share a story: energy and matter moving along a path.</p><p className="muted">This first cutaway connects three lessons. Detailed structural, heating, hot-water and ventilation layers are future work.</p></div></section>; }
