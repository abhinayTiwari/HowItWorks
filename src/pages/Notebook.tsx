import { useRef, useState } from 'react';
import { Bookmark, BookOpen, Download, Upload, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { lessons } from '../content/lessons';
import { LessonCard } from '../components/LessonCard';
import { defaultPreferences, usePreferences } from '../storage/preferences';

export default function Notebook() {
  const { data, replace } = usePreferences();
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const saved = lessons.filter(l => data.bookmarks.includes(l.id));
  const visited = lessons.filter(l => data.progress[l.id]);
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'how-it-works-progress.json'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="page-section"><div className="eyebrow">YOUR FIELD NOTES</div><h1>A little more understood.</h1><p className="page-lead">Saved lessons and your place in each explanation. Kept on this device, without an account.</p><div className="notebook-section"><h2><BookOpen size={22}/>Your explorations</h2>{visited.length ? <div className="history-list">{visited.map(l => <Link key={l.id} to={`/lesson/${l.id}`}><span>{l.title}</span><span>{data.progress[l.id]?.completed ? 'Completed' : `Continue at step ${(data.progress[l.id]?.step ?? 0) + 1} of 8`}</span></Link>)}</div> : <div className="empty-inline"><p>Your learning history will appear here after you open a lesson.</p><Link to="/explore" className="text-link">Find your first mechanism</Link></div>}</div><div className="notebook-section"><h2><Bookmark size={22}/>Saved for a closer look</h2>{saved.length ? <div className="lesson-grid">{saved.map(l => <LessonCard key={l.id} lesson={l}/>)}</div> : <div className="empty-inline"><p>Use the bookmark on any lesson to keep it here.</p></div>}</div><div className="data-tools"><div><h3>Your progress belongs to you.</h3><p>Export a backup, or import one to replace the data on this device.</p></div><div className="data-buttons"><button className="button secondary" onClick={download}><Download size={16}/>Export</button><button className="button secondary" onClick={() => input.current?.click()}><Upload size={16}/>Import</button><button className="icon-button" aria-label="Clear local progress" onClick={() => setConfirm(true)}><Trash2 size={18}/></button></div><input className="sr-only" type="file" accept="application/json,.json" ref={input} aria-label="Import progress file" onChange={async e => { const file = e.target.files?.[0]; if (!file) return; try { if (file.size > 100_000) throw new Error('Too large'); replace(JSON.parse(await file.text())); setNotice('Progress imported.'); } catch { setNotice('This file is not a valid version 1 progress backup. Nothing was changed.'); } e.target.value = ''; }}/></div>{confirm && <div className="clear-confirm" role="alert"><p>Clear your saved lessons, answers and preferences on this device?</p><button className="button secondary" onClick={() => setConfirm(false)}>Keep my data</button><button className="button danger" onClick={() => { replace(defaultPreferences); setConfirm(false); setNotice('Local progress cleared.'); }}>Clear local data</button></div>}{notice && <p role="status" className="import-status">{notice}</p>}</section>;
}
