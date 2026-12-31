import { Bookmark, Clock, Droplets, Lightbulb, Snowflake } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Lesson } from '../content/schema';
import { usePreferences } from '../storage/preferences';

export function Miniature({ id }: { id: string }) {
  return <svg viewBox="0 0 240 150" role="img" aria-label={id === 'refrigerator' ? 'Refrigerator cooling circuit' : id === 'toilet' ? 'Toilet tank and trap' : 'A switch connected to a lamp'}>
    <path d="M25 126H215" stroke="#9ea99b" opacity=".4"/>
    {id === 'refrigerator' ? <>
      <path d="M72 23L145 14 165 27V124L144 134 72 124Z" fill="#bfcfc2" stroke="#779681"/><path d="M72 23L144 31V134L72 124Z" fill="#edf1e8" stroke="#779681"/><path d="M72 61L144 68M133 44V54M133 80V98" stroke="#6a8b75" strokeWidth="2"/>
      <path d="M151 45H183V53H157V63H183V73H157V83H183V93H151V115" stroke="#cd815b" fill="none" strokeWidth="3"/><path d="M151 115H163V106H175V118H163" fill="#577463" stroke="#577463" strokeWidth="3"/>
      <path d="M50 47L58 39M49 68H58M52 86L60 93" stroke="#77ada9" strokeWidth="2"/>
    </> : id === 'toilet' ? <>
      <rect x="128" y="29" width="56" height="59" rx="6" fill="#f6f8f1" stroke="#7c9a8d" strokeWidth="2"/><path d="M134 55H178V82H134Z" fill="#a4d5d3"/><path d="M142 80V39H165V50" fill="none" stroke="#6c8d7e" strokeWidth="3"/><circle cx="166" cy="54" r="7" fill="#e6b571"/>
      <path d="M60 86H184Q178 115 149 115L160 129H99L110 108Q68 108 60 86Z" fill="#f6f8f1" stroke="#7c9a8d" strokeWidth="2"/><ellipse cx="121" cy="86" rx="60" ry="9" fill="#d5e8e2" stroke="#7c9a8d" strokeWidth="2"/><path d="M124 96Q150 105 151 94Q155 80 164 95V123" fill="none" stroke="#65aaa8" strokeWidth="4"/>
    </> : <>
      <path d="M56 106V41H116M150 41H190V109H57" fill="none" stroke="#b28e4e" strokeWidth="3"/><path d="M115 41L142 27" stroke="#587967" strokeWidth="4"/><circle cx="115" cy="41" r="4" fill="#587967"/><circle cx="151" cy="41" r="4" fill="#587967"/>
      <circle cx="190" cy="72" r="24" fill="#f3dfa6" stroke="#b5995b" strokeWidth="2"/><path d="M184 92V73L189 79 195 69 198 92" fill="none" stroke="#b68331" strokeWidth="2"/><rect x="180" y="94" width="20" height="11" rx="3" fill="#7f8d7c"/>
      <circle cx="56" cy="78" r="19" fill="#e6eae1" stroke="#7f9483"/><path d="M44 78Q50 61 56 78T68 78" fill="none" stroke="#587967" strokeWidth="2"/>
    </>}
  </svg>;
}

export function LessonCard({ lesson, index }: { lesson: Lesson; index?: number }) {
  const { data, bookmark } = usePreferences();
  const Icon = lesson.id === 'refrigerator' ? Snowflake : lesson.id === 'toilet' ? Droplets : Lightbulb;
  const progress = data.progress[lesson.id];
  return <article className={`lesson-card card-${lesson.id}`}>
    <Link className="lesson-art" to={`/lesson/${lesson.id}`} tabIndex={-1} aria-hidden="true"><Miniature id={lesson.id}/><span className="art-tag"><Icon size={13}/>{lesson.principle}</span></Link>
    <div className="lesson-card-body"><div className="eyebrow">{lesson.category}{index !== undefined && <span className="issue-index">FIELD NOTE {String(index + 1).padStart(2, '0')}</span>}</div><h3><Link to={`/lesson/${lesson.id}`}>{lesson.title}</Link></h3><p>{lesson.subtitle}</p><div className="card-footer"><span><Clock size={14}/>{lesson.duration} min · Interactive</span><button className={`icon-button ${data.bookmarks.includes(lesson.id) ? 'saved' : ''}`} aria-label={`${data.bookmarks.includes(lesson.id) ? 'Unsave' : 'Save'} ${lesson.title}`} aria-pressed={data.bookmarks.includes(lesson.id)} onClick={() => bookmark(lesson.id)}><Bookmark size={18} fill={data.bookmarks.includes(lesson.id) ? 'currentColor' : 'none'}/></button></div>{progress && <div className="card-progress" aria-label={progress.completed ? 'Completed' : `Last visited step ${progress.step + 1} of 8`}><span style={{ width: `${progress.completed ? 100 : ((progress.step + 1) / 8) * 100}%` }}/></div>}</div>
  </article>;
}
