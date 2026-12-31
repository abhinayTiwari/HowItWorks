import { Component, lazy, Suspense, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BookOpen, Compass, Home as HomeIcon, Menu, Moon, Sun, X, Settings2 } from 'lucide-react';
import { PreferencesProvider, usePreferences } from '../storage/preferences';
import Home from '../pages/Home';

const Lesson = lazy(() => import('../pages/Lesson'));
const Explore = lazy(() => import('../pages/Explore').then(m => ({ default: m.Explore })));
const House = lazy(() => import('../pages/Explore').then(m => ({ default: m.HousePage })));
const Notebook = lazy(() => import('../pages/Notebook'));

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Application error', error, info.componentStack); }
  render() { return this.state.failed ? <main className="empty-state"><h1>Something interrupted this exploration.</h1><p>Your saved progress is still on this device. Reload to try again.</p><button className="button primary" onClick={() => location.reload()}>Reload the application</button></main> : this.props.children; }
}

function Shell() {
  const { data, update, unavailable } = usePreferences();
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); setMenu(false); setSettings(false); }, [location.pathname]);
  useEffect(() => { const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setSettings(false); } }; window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape); }, []);
  return <><a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a><header className="site-header"><div className="header-inner"><Link className="wordmark" to="/" aria-label="How It Works home"><span className="brand-symbol"><span/><span/><i/></span>how it works<span className="wordmark-period">.</span></Link><nav className={menu ? 'main-nav mobile-open' : 'main-nav'} aria-label="Main navigation"><NavLink to="/explore"><Compass size={16}/>Explore</NavLink><NavLink to="/house"><HomeIcon size={16}/>The house</NavLink><NavLink to="/notebook"><BookOpen size={16}/>My notebook</NavLink></nav><div className="header-actions"><button className="icon-button theme-button" aria-label={`Switch to ${data.theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => update({ theme: data.theme === 'dark' ? 'light' : 'dark' })}>{data.theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="icon-button" aria-label="Learning preferences" aria-expanded={settings} onClick={() => setSettings(v => !v)}><Settings2 size={18}/></button><button className="icon-button menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(v => !v)}>{menu ? <X size={21}/> : <Menu size={21}/>}</button></div>{settings && <div className="preferences-panel"><div><strong>Learning preferences</strong><button className="icon-button" aria-label="Close preferences" onClick={() => setSettings(false)}><X size={16}/></button></div><label>Appearance<select value={data.theme} onChange={e => update({ theme: e.target.value as typeof data.theme })}><option value="system">Follow device</option><option value="light">Light</option><option value="dark">Dark</option></select></label><label className="checkbox-label"><input type="checkbox" checked={data.reducedMotion} onChange={e => update({ reducedMotion: e.target.checked })}/>Reduce animation</label><p>Device reduced-motion settings are also respected. All lessons work without audio.</p></div>}</div></header>{unavailable && <div className="storage-notice" role="status">Local storage is unavailable or saved data could not be read. Progress may be temporary; export it from My notebook.</div>}<main id="main-content" tabIndex={-1} className={`main-content ${location.pathname.startsWith('/lesson/') ? 'lesson-container' : ''}`}><Suspense fallback={<div className="page-loading">Opening your exploration…</div>}><Routes><Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/><Route path="/house" element={<House/>}/><Route path="/lesson/:id" element={<Lesson/>}/><Route path="/notebook" element={<Notebook/>}/><Route path="*" element={<div className="empty-state"><h1>Let's find another way in.</h1><Link to="/explore" className="button primary">Explore lessons</Link></div>}/></Routes></Suspense></main><footer className="site-footer"><Link to="/" className="footer-brand">how it works.</Link><span>Made for curious minds. Free to explore.</span><span className="development-note">Development preview · 3 lessons</span></footer></>;
}

export default function App() { return <ErrorBoundary><PreferencesProvider><HashRouter><Shell/></HashRouter></PreferencesProvider></ErrorBoundary>; }
