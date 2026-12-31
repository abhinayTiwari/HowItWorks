import { Link } from 'react-router-dom';
import { BookOpen, Compass, Search } from 'lucide-react';
import { useState } from 'react';
import { House } from '../components/House';
import { LessonCard } from '../components/LessonCard';
import { lessons } from '../content/lessons';
import { usePreferences } from '../storage/preferences';

export default function Home() {
  const [query, setQuery] = useState('');
  const { data } = usePreferences();
  const recent = Object.entries(data.progress).sort((a, b) => b[1]!.updated.localeCompare(a[1]!.updated))[0];
  const resume = recent && lessons.find(l => l.id === recent[0]);
  return <>
    <section className="home-intro"><div><div className="eyebrow"><span className="small-line"/>A FIELD GUIDE TO THE EVERYDAY</div><h1>Ordinary things.<br/><span>Extraordinary workings.</span></h1><p>Look inside. Follow the connections. Discover the small mechanisms that make your world work.</p></div><form className="home-search" action="#/explore" onSubmit={e => { e.preventDefault(); window.location.hash = `/explore?q=${encodeURIComponent(query)}`; }}><label htmlFor="curiosity-search">What are you curious about?</label><div className="search-input"><Search size={19}/><input id="curiosity-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Why is the back of my fridge warm?"/><button aria-label="Search lessons" type="submit">Explore</button></div><span>Try “water”, “heat”, or “light switch”</span></form></section>
    <section className="home-house"><div className="section-heading"><div><span className="eyebrow">START SOMEWHERE FAMILIAR</span><h2>A world inside your home.</h2></div><Link className="quiet-link" to="/house"><Compass size={17}/>Explore the house</Link></div><House compact/></section>
    {resume && <div className="resume-strip"><BookOpen size={22}/><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><p>{resume.title} <span>· Step {recent[1]!.step + 1} of 8</span></p></div><Link className="button secondary" to={`/lesson/${resume.id}`}>{recent[1]!.completed ? 'Revisit lesson' : 'Continue learning'}</Link></div>}
    <section className="field-notes"><div className="section-heading"><div><span className="eyebrow">THREE WAYS TO SEE THINGS DIFFERENTLY</span><h2>Take a closer look.</h2></div><Link to="/explore" className="quiet-link">Browse the library</Link></div><div className="lesson-grid">{lessons.map((lesson, index) => <LessonCard key={lesson.id} lesson={lesson} index={index}/>)}</div></section>
    <aside className="curiosity-note"><div className="eyebrow">A QUESTION TO TAKE WITH YOU</div><p>“If your refrigerator makes things cold,<br/>why is the back of it warm?”</p><Link to="/lesson/refrigerator" className="text-link">Follow the heat</Link></aside>
  </>;
}
