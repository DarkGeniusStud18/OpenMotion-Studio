import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

const GITHUB_URL = 'https://github.com/DarkGeniusStud18/OpenMotion-Studio';
const README_URL = `${GITHUB_URL}/blob/main/README.md`;
const PRODUCT_URL = `${GITHUB_URL}/blob/main/docs/PRODUCT-FINAL.md`;
const NAV = [{path: '/', label: 'Home'}, {path: '/docs', label: 'Docs'}, {path: '/roadmap', label: 'Roadmap'}, {path: '/community', label: 'Community'}];
const pillars = [
  ['01', 'Code stays canonical', 'Keep HTML, React and animation logic in your own source files. OpenMotion adds a visual control surface without trapping your project in a proprietary format.'],
  ['02', 'Every frame is inspectable', 'Scrub, select and understand what is on screen. A shared driver contract makes the canvas, timeline and inspector work across engines.'],
  ['03', 'Local by default', 'Preview and render on your machine, without an account or a cloud dependency. Scale and governance can come later.'],
];

function useRoute() {
  const [route, setRoute] = useState(window.location.pathname);
  useEffect(() => { const onPop = () => setRoute(window.location.pathname); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop); }, []);
  const go = (path) => { window.history.pushState({}, '', path); setRoute(path); window.scrollTo({top: 0, behavior: 'smooth'}); };
  return [route, go];
}

function App() {
  const [route, go] = useRoute();
  const [stars, setStars] = useState(null);
  useEffect(() => { fetch('https://api.github.com/repos/DarkGeniusStud18/OpenMotion-Studio').then((response) => response.ok ? response.json() : null).then((repo) => repo && setStars(repo.stargazers_count)).catch(() => {}); }, []);
  return <><Header route={route} go={go} stars={stars} /><main>{route === '/docs' ? <Docs go={go} /> : route === '/roadmap' ? <Roadmap /> : route === '/community' ? <Community /> : <Home go={go} stars={stars} />}</main><Footer go={go} /></>;
}

function Header({route, go, stars}) {
  return <header className="site-header"><a className="wordmark" href="/" onClick={(event) => {event.preventDefault(); go('/');}}><span className="mark">O</span><span>OpenMotion<span className="dim">.studio</span></span></a><nav>{NAV.map((item) => <a key={item.path} className={route === item.path ? 'active' : ''} href={item.path} onClick={(event) => {event.preventDefault(); go(item.path);}}>{item.label}</a>)}</nav><a className="github-link" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <span>{stars === null ? '☆' : `★ ${stars}`}</span> ↗</a></header>;
}

function Home({go, stars}) {
  return <>
    <section className="hero shell"><div className="hero-copy"><p className="kicker"><i /> LOCAL-FIRST VIDEO DEVELOPMENT</p><h1>Make motion<br /><em>visible.</em></h1><p className="lead">OpenMotion Studio is the visual development environment for programmatic video. Connect your source code to a deterministic canvas, timeline, inspector and render pipeline.</p><div className="actions"><a className="button primary" href="/docs" onClick={(event) => {event.preventDefault(); go('/docs');}}>Explore the docs <span>↗</span></a><a className="button secondary" href={GITHUB_URL} target="_blank" rel="noreferrer">View on GitHub <span>★ {stars ?? '—'}</span></a></div></div><div className="hero-art"><div className="art-grid" /><div className="art-window"><div className="art-bar"><span /><span /><span /><b>OPENMOTION / MAIN</b></div><div className="art-stage"><div className="orb" /><div className="art-label">FRAME 00142</div><strong>CODE<br />BECOMES<br /><i>motion.</i></strong><div className="art-line" /></div><div className="art-timeline"><i /><i /><i /><i /></div></div><span className="art-note note-a">01 / CANVAS</span><span className="art-note note-b">DETERMINISTIC</span></div></section>
    <section className="ticker"><div>HTML / GSAP <b>✦</b> REMOTION <b>✦</b> HYPERFRAMES <b>✦</b> OPEN SOURCE <b>✦</b> LOCAL FIRST <b>✦</b> HTML / GSAP <b>✦</b> REMOTION</div></section>
    <section className="manifesto shell"><div><p className="kicker">THE MISSING CONTROL SURFACE</p><h2>Programmatic video<br /><em>without the black box.</em></h2></div><p className="manifesto-copy">The best animation tools are already in your codebase. OpenMotion gives them a shared visual layer: a studio for previewing, scrubbing, inspecting and rendering without taking ownership of the source.</p></section>
    <section className="pillars shell">{pillars.map(([number, title, text]) => <article key={number}><span className="number">{number}</span><h3>{title}</h3><p>{text}</p></article>)}</section>
    <section className="cta shell"><p className="kicker">THE STUDIO IS OPEN</p><h2>Build the frame<br /><em>you can already see.</em></h2><a className="button primary" href={GITHUB_URL} target="_blank" rel="noreferrer">Start on GitHub ↗</a></section>
  </>;
}

function PageHero({eyebrow, title, copy}) { return <section className="page-hero shell"><p className="kicker"><i /> {eyebrow}</p><h1>{title}</h1><p className="lead">{copy}</p></section>; }
function Docs({go}) { return <><PageHero eyebrow="DOCUMENTATION" title={<>Your source.<br /><em>Our surface.</em></>} copy="Learn the mental model behind OpenMotion, run the local studio and build drivers that keep your rendering stack flexible." /><section className="doc-grid shell"><DocCard title="01 / Quickstart" text="Install dependencies, start the Studio and open the deterministic HyperFrames sample." code="npm install\nnpm run studio" /><DocCard title="02 / Driver model" text="Every engine implements detect, load, seek, inspect, capture and render behind one public contract." code="MotionDriver\n  .detect(projectPath)\n  .load(projectPath)" /><DocCard title="03 / Render" text="Create a local request, inspect its job state and copy a reproducible command for headless work." code="npm run detect -- .\nnpm run render:hyperframes" /></section><section className="docs-links shell"><a href={README_URL} target="_blank" rel="noreferrer">Read the full README ↗</a><a href={PRODUCT_URL} target="_blank" rel="noreferrer">Product architecture ↗</a><a href={GITHUB_URL} target="_blank" rel="noreferrer">Source on GitHub ↗</a></section></>; }
function DocCard({title, text, code}) { return <article className="doc-card"><p className="kicker">{title}</p><p>{text}</p><pre>{code}</pre></article>; }
function Roadmap() { return <><PageHero eyebrow="ROADMAP" title={<>From first frame<br /><em>to full studio.</em></>} copy="OpenMotion is being built in public, one composable milestone at a time." /><section className="roadmap shell">{[['A', 'MVP canvas', 'HyperFrames preview, transport, timeline and DOM inspector.', 'shipped'], ['B', 'Core SDK', 'Typed driver contract, registry, project detection and render jobs.', 'shipped'], ['C', 'Remotion parity', 'Composition manifests and the second first-class driver.', 'active'], ['D', 'Authoring loop', 'Safe props editing, source bridge and hot reload.', 'next'], ['E', 'Agent workflows', 'Local MCP adapter, captures, subtitles and batch manifests.', 'next'], ['F', 'Enterprise scale', 'Teams, governance, managed workers and support tooling.', 'future']].map(([letter, title, text, state]) => <article className={`roadmap-row ${state}`} key={letter}><span className="roadmap-letter">{letter}</span><div><h3>{title}</h3><p>{text}</p></div><span className="state">{state}</span></article>)}</section></>; }
function Community() { return <><PageHero eyebrow="COMMUNITY" title={<>Built in public.<br /><em>Shaped together.</em></>} copy="OpenMotion is for creative developers, motion designers and agents who believe code-driven video deserves a first-class workspace." /><section className="community-grid shell"><a className="community-card" href={GITHUB_URL} target="_blank" rel="noreferrer"><span>↗</span><h3>GitHub</h3><p>Follow the source, open issues and ship the next driver.</p></a><a className="community-card" href="https://github.com/DarkGeniusStud18/OpenMotion-Studio/discussions" target="_blank" rel="noreferrer"><span>↗</span><h3>Discussions</h3><p>Share workflows, scenes and ideas for the studio.</p></a><div className="community-card"><span>✦</span><h3>Local first</h3><p>No account required. Your source and renders stay on your machine.</p></div></section></>; }
function Footer({go}) { return <footer className="site-footer shell"><a className="wordmark" href="/" onClick={(event) => {event.preventDefault(); go('/');}}><span className="mark">O</span> OpenMotion<span className="dim">.studio</span></a><span>Programmatic video, made visual.</span><span>Apache-2.0 open core · © 2026</span></footer>; }

createRoot(document.getElementById('root')).render(<App />);
