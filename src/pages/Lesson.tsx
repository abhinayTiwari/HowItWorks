import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, Check, ChevronLeft, ChevronRight, CircleHelp, Eye, EyeOff, Maximize, Pause, Play, RotateCcw, Share2, Volume2, VolumeX, X, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getLesson } from '../content/lessons';
import type { Lesson as LessonDefinition } from '../content/schema';
import type { Depth, SimulationProps } from '../types';
import { depthLabels, usePreferences } from '../storage/preferences';
import { useMotionPreference } from '../hooks/useMotionPreference';

const registry = {
  refrigerator: lazy(() => import('../visualizations/Refrigerator')),
  toilet: lazy(() => import('../visualizations/Toilet')),
  'light-switch': lazy(() => import('../visualizations/Circuit')),
};

function Question({ question, onAnswer, selected }: { question: LessonDefinition['prediction']; selected?: number; onAnswer: (value: number) => void }) {
  return <fieldset className="question"><legend>{question.question}</legend><div>{question.options.map((option, i) => <button type="button" key={option} onClick={() => onAnswer(i)} aria-pressed={selected === i} className={`answer ${selected === i ? 'chosen' : ''} ${selected !== undefined && i === question.answer ? 'correct' : ''}`}><span className="answer-letter">{selected !== undefined && i === question.answer ? <Check size={14}/> : String.fromCharCode(65 + i)}</span>{option}</button>)}</div>{selected !== undefined && <p className="answer-feedback" role="status"><strong>{selected === question.answer ? 'That’s it. ' : 'Let’s trace it. '}</strong>{question.explanation}</p>}</fieldset>;
}

export default function LessonPage() {
  const { id = '' } = useParams();
  const lesson = getLesson(id);
  return lesson ? <LessonPlayer key={lesson.id} lesson={lesson}/> : <section className="empty-state"><h1>That lesson isn't here.</h1><p>Explore the available mechanisms in the library.</p><Link to="/explore" className="button primary">Browse lessons</Link></section>;
}

function LessonPlayer({ lesson }: { lesson: LessonDefinition }) {
  const { data, update, progress, bookmark } = usePreferences();
  const [params, setParams] = useSearchParams();
  const requested = params.get('step');
  const saved = data.progress[lesson.id];
  const [step, setStep] = useState(requested !== null && /^\d+$/.test(requested) ? Math.min(7, Number(requested)) : saved?.step ?? 0);
  const reducedMotion = useMotionPreference();
  const [playing, setPlaying] = useState(!reducedMotion);
  const [visible, setVisible] = useState(!document.hidden);
  const [speed, setSpeed] = useState(1);
  const [labels, setLabels] = useState(true);
  const [flows, setFlows] = useState(true);
  const [inspect, setInspect] = useState<string | null>(null);
  const [reset, setReset] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [prediction, setPrediction] = useState<number>();
  const [notice, setNotice] = useState('');
  const [narrating, setNarrating] = useState(false);
  const [localVoice, setLocalVoice] = useState<SpeechSynthesisVoice>();
  const stage = useRef<HTMLDivElement>(null);
  const current = lesson.steps[step];
  const Visualization = registry[lesson.id];
  const component = lesson.components.find(c => c.id === inspect);
  const answers = saved?.answers ?? {};
  const passed = lesson.quiz.every((q, i) => answers[String(i)] === q.answer);

  useEffect(() => { if (requested !== null && /^\d+$/.test(requested)) setStep(Math.min(7, Number(requested))); }, [requested]);
  useEffect(() => { progress(lesson.id, { step }); }, [lesson.id, step]); // eslint-disable-line react-hooks/exhaustive-deps -- persist navigation, not every store update
  useEffect(() => {
    const listener = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  }, []);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const voices = () => setLocalVoice(speechSynthesis.getVoices().find(v => v.localService && v.lang.startsWith('en')));
    voices(); speechSynthesis.addEventListener('voiceschanged', voices);
    return () => { speechSynthesis.removeEventListener('voiceschanged', voices); speechSynthesis.cancel(); };
  }, []);
  useEffect(() => { if ('speechSynthesis' in window) speechSynthesis.cancel(); setNarrating(false); }, [step, data.depth, playing]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4500); return () => clearTimeout(timer); }, [notice]);

  function go(next: number) {
    setStep(next); setInspect(null); setParams({ step: String(next) }, { replace: true });
  }
  async function share() {
    const url = new URL(window.location.href); url.hash = `/lesson/${lesson.id}?step=${step}`;
    try { await navigator.clipboard.writeText(url.toString()); setNotice('Lesson link copied.'); } catch { setNotice('Copy the address from your browser to share this step.'); }
  }
  function narrate() {
    if (!localVoice) return;
    speechSynthesis.cancel();
    if (narrating) { setNarrating(false); return; }
    const utterance = new SpeechSynthesisUtterance(`${current.title}. ${current.explanation[data.depth]}`);
    utterance.voice = localVoice; utterance.rate = Math.min(1.5, speed); utterance.onend = () => setNarrating(false); utterance.onerror = () => setNarrating(false);
    setNarrating(true); speechSynthesis.speak(utterance);
  }
  const props: SimulationProps = { step, playing: playing && visible, speed, labels, flows, reducedMotion, focus: current.focus, onInspect: setInspect };

  return <section className="lesson-page">
    <div className="lesson-breadcrumb"><Link to="/explore"><ChevronLeft size={15}/>All lessons</Link><span>/</span><span>{lesson.category}</span><span className="lesson-duration">{lesson.duration} minute exploration</span></div>
    <div className="lesson-heading"><div><div className="eyebrow">{lesson.principle} · {lesson.room}</div><h1>{lesson.title}</h1><p>{lesson.question}</p></div><div className="lesson-actions"><button className="icon-button" aria-label={data.bookmarks.includes(lesson.id) ? 'Unsave lesson' : 'Save lesson'} aria-pressed={data.bookmarks.includes(lesson.id)} onClick={() => bookmark(lesson.id)}><Bookmark size={20} fill={data.bookmarks.includes(lesson.id) ? 'currentColor' : 'none'}/></button><button className="icon-button" aria-label="Copy lesson link" onClick={share}><Share2 size={20}/></button></div></div>
    <div className={`lesson-workspace ${pinned ? 'model-pinned' : ''}`}>
      <div className="visual-column"><div className="visual-stage" ref={stage}>
        <div className="visual-heading"><span className="eyebrow">THE WORKING MODEL</span><span className="model-badge">Simplified simulation</span><button className="pin-model" aria-pressed={pinned} onClick={() => setPinned(v => !v)}>{pinned ? 'Show experiments' : 'Keep diagram in view'}</button></div>
        <div className="visual-controls"><button className={`icon-button ${playing ? 'active' : ''}`} onClick={() => setPlaying(v => !v)} aria-label={playing ? 'Pause simulation' : 'Play simulation'}>{playing ? <Pause size={18}/> : <Play size={18}/>}</button><button className="icon-button" onClick={() => { setReset(v => v + 1); setInspect(null); }} aria-label="Reset simulation"><RotateCcw size={17}/></button><label className="speed-control"><span className="sr-only">Playback speed</span><select value={speed} onChange={e => setSpeed(Number(e.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label><span className="toolbar-divider"/><button className="text-control" onClick={() => setLabels(v => !v)} aria-pressed={labels}>{labels ? <Eye size={16}/> : <EyeOff size={16}/>}Labels</button><button className="text-control" onClick={() => setFlows(v => !v)} aria-pressed={flows}>Flows</button><button className="icon-button fullscreen" aria-label="Fullscreen simulation" onClick={async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else if (stage.current?.requestFullscreen) await stage.current.requestFullscreen(); else setNotice('Fullscreen is not available in this browser.'); } catch { setNotice('Fullscreen is not available in this browser.'); } }}><Maximize size={17}/></button></div>
        <Suspense fallback={<div className="simulation-loading">Preparing the working model…</div>}><Visualization key={reset} {...props}/></Suspense>
        <div className="diagram-caption"><span className="caption-marker"/> {current.caption}</div>
        {reducedMotion && <p className="motion-note">Reduced motion is on. Use the controls and lesson steps to explore each state.</p>}
      </div>
      <AnimatePresence>{component && <motion.aside initial={reducedMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="component-inspector"><Info size={20}/><div><span className="eyebrow">INSIDE THE SYSTEM</span><h3>{component.name}</h3><p>{component.description}</p></div><button className="icon-button" aria-label="Close component details" onClick={() => setInspect(null)}><X size={17}/></button></motion.aside>}</AnimatePresence>
      <details className="component-list"><summary>Inspect the components</summary><div>{lesson.components.map(c => <button key={c.id} className="component-chip" aria-pressed={inspect === c.id} onClick={() => setInspect(c.id)}>{c.name}</button>)}</div></details>
      </div>
      <aside className="lesson-narrative"><div className="depth-selector"><label htmlFor="depth">YOUR LEVEL OF DETAIL</label><select id="depth" value={data.depth} onChange={e => update({ depth: e.target.value as Depth })}>{Object.entries(depthLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div>
        <div className="step-track" aria-label="Lesson steps">{lesson.steps.map((s, i) => <button key={s.title} title={s.title} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={step === i ? 'step' : undefined} className={i === step ? 'current' : i < step ? 'visited' : ''} onClick={() => go(i)}><span>{i + 1}</span></button>)}</div>
        <div className="step-heading"><span className="eyebrow">STEP {String(step + 1).padStart(2, '0')} OF 08</span><button className="icon-button" aria-label={narrating ? 'Stop narration' : 'Read this step aloud'} disabled={!localVoice} title={localVoice ? 'Uses a local device voice' : 'No local English voice available; full text is below'} onClick={narrate}>{narrating ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button></div>
        <AnimatePresence mode="wait"><motion.div key={`${step}-${data.depth}`} initial={reducedMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .12 }}><h2>{current.title}</h2><p className="explanation">{current.explanation[data.depth]}</p></motion.div></AnimatePresence>
        {step === 0 && <div className="prediction"><div className="eyebrow"><CircleHelp size={15}/>BEFORE YOU LOOK INSIDE</div><Question question={lesson.prediction} selected={prediction} onAnswer={setPrediction}/><p className="muted small-text">Make a guess, or continue to explore.</p></div>}
        {step === 5 && <div className="try-note"><strong>Your turn</strong><p>Change one control below the model. Compare the result, then reset and try another condition.</p></div>}
        {step === 6 && <div className="try-note fault-note"><strong>A symptom can have several causes.</strong><p>Use the fault control below the diagram to compare behavior. This is an explanation of a mechanism, not a diagnosis.</p></div>}
        {step === 7 && <div className="knowledge-check"><div className="eyebrow">CHECK YOUR MENTAL MODEL</div>{lesson.quiz.map((q, i) => <Question key={q.question} question={q} selected={answers[String(i)]} onAnswer={value => progress(lesson.id, { answers: { ...answers, [String(i)]: value } })}/>)}<button className="button primary finish-button" disabled={!passed} onClick={() => { progress(lesson.id, { completed: true }); setNotice('Lesson completed. Your progress is saved on this device.'); }}>{saved?.completed ? <><Check size={17}/>Lesson completed</> : 'Complete this lesson'}</button>{!passed && <p className="small-text muted">Explore both questions to complete the lesson.</p>}</div>}
        <div className="step-navigation"><button className="button secondary" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft size={16}/>Previous</button>{step < 7 ? <button className="button primary" onClick={() => go(step + 1)}>Next step<ChevronRight size={16}/></button> : <Link className="button secondary" to="/explore">Keep exploring</Link>}</div>
        <button className="restart-button" onClick={() => { go(0); setReset(v => v + 1); setPrediction(undefined); progress(lesson.id, { step: 0, completed: false, answers: {} }); }}>Restart lesson</button>
      </aside>
    </div>
    <div className="lesson-bottom"><details className="sources"><summary>Sources, assumptions & model limits</summary><p>{lesson.reviewStatus} Version {lesson.version} · Source check: {lesson.reviewed}.</p><ul>{lesson.assumptions.map(a => <li key={a}>{a}</li>)}</ul><ul>{lesson.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></details><p className="safety-note"><Info size={16}/>{lesson.safety}</p><div className="related-lessons"><span className="eyebrow">KEEP CONNECTING THE DOTS</span>{lesson.related.map(id => { const related = getLesson(id)!; return <Link key={id} to={`/lesson/${id}`}>{related.title}</Link>; })}</div></div>
    {notice && <div className="toast" role="status">{notice}</div>}
  </section>;
}
