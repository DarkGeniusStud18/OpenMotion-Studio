import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';

const FPS = 30;
const DURATION = 300;
const SCENE_URL = '/openmotion-demo/index.html';
const initialLayers = [
  {id: 'scene', label: 'Scene / main', type: 'composition', color: '#ff5c35', start: 0, duration: DURATION},
  {id: 'orb', label: 'Orb / hero-glow', type: 'shape', color: '#ff5c35', start: 0, duration: 180},
  {id: 'eyebrow', label: 'Text / eyebrow', type: 'text', color: '#d7d4cc', start: 0, duration: 90},
  {id: 'title', label: 'Text / title', type: 'text', color: '#f4f1ea', start: 12, duration: 180},
  {id: 'subtitle', label: 'Text / subtitle', type: 'text', color: '#a9a69e', start: 50, duration: 220},
  {id: 'progress', label: 'UI / progress-line', type: 'shape', color: '#f4f1ea', start: 0, duration: DURATION},
];
const formatTime = (frame, fps = FPS) => `${String(Math.floor(frame / fps / 60)).padStart(2, '0')}:${String(Math.floor(frame / fps) % 60).padStart(2, '0')}:${String(frame % fps).padStart(2, '0')}`;

export const App = () => {
  const sceneRef = useRef(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fps, setFps] = useState(FPS);
  const [duration, setDuration] = useState(DURATION);
  const [layers, setLayers] = useState(initialLayers);
  const [sceneMeta, setSceneMeta] = useState({width: 1920, height: 1080, name: 'main'});
  const [catalog, setCatalog] = useState([]);
  const [renderCenterOpen, setRenderCenterOpen] = useState(false);
  const [renderJobs, setRenderJobs] = useState([]);
  const [selectedLayer, setSelectedLayer] = useState('title');
  const [sceneReady, setSceneReady] = useState(false);
  const [inspected, setInspected] = useState(null);
  const [notice, setNotice] = useState('Local driver ready');
  const selected = useMemo(() => layers.find((layer) => layer.id === selectedLayer) ?? layers[0], [layers, selectedLayer]);
  useEffect(() => {
    let cancelled = false;
    fetch('/openmotion-demo/openmotion.scene.json')
      .then((response) => { if (!response.ok) throw new Error(`Scene manifest returned ${response.status}`); return response.json(); })
      .then((manifest) => {
        if (cancelled) return;
        setFps(manifest.fps);
        setDuration(manifest.durationInFrames);
        setSceneMeta({width: manifest.width, height: manifest.height, name: manifest.name});
        const applyManifest = (overrides) => {
          const saved = JSON.parse(window.localStorage.getItem('openmotion-overrides:openmotion-demo') ?? '{}');
          const merged = {...(overrides?.layers ?? {}), ...(saved.layers ?? {})};
          setLayers(manifest.layers.map((layer) => ({...layer, label: layer.name, start: layer.startFrame ?? 0, duration: layer.durationInFrames ?? manifest.durationInFrames, props: {...(layer.props ?? {}), ...(merged[layer.id] ?? {})}, color: layer.type === 'text' ? '#d7d4cc' : '#ff5c35'})));
        };
        fetch('/openmotion-demo/openmotion.overrides.json').then((response) => response.ok ? response.json() : null).then(applyManifest).catch(() => applyManifest(null));
        setNotice('Scene manifest loaded · driver metadata active');
      })
      .catch(() => setNotice('Manifest unavailable · using local fallback metadata'));
    return () => { cancelled = true; };
  }, []);
  const sendFrame = useCallback((nextFrame) => {
    const safeFrame = Math.max(0, Math.min(duration - 1, Math.round(nextFrame)));
    setFrame(safeFrame);
    sceneRef.current?.contentWindow?.postMessage({type: 'OPENMOTION_SET_FRAME', frame: safeFrame, fps}, '*');
  }, [duration, fps]);
  useEffect(() => {
    if (!playing) return undefined;
    let animationFrame;
    const startedAt = performance.now() - (frame / fps) * 1000;
    const tick = (now) => {
      const next = Math.floor(((now - startedAt) / 1000) * fps);
      if (next >= duration) { setPlaying(false); sendFrame(0); return; }
      sendFrame(next); animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [playing, frame, fps, duration, sendFrame]);
  useEffect(() => {
    const onMessage = (event) => {
      if (event.data?.type === 'OPENMOTION_SCENE_READY') { setSceneReady(true); setNotice('Scene connected · deterministic frame control active'); sendFrame(frame); }
      if (event.data?.type === 'OPENMOTION_INSPECT') setInspected(event.data.payload);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frame, sendFrame]);
  useEffect(() => {
    fetch('/project-catalog.json').then((response) => response.ok ? response.json() : null).then((data) => data && setCatalog(data.projects ?? [])).catch(() => {});
  }, []);
  const copyRenderCommand = async () => { await navigator.clipboard?.writeText('npm run render:hyperframes'); setNotice('Copied: npm run render:hyperframes'); };
  const queueRender = ({format, startFrame, endFrame, output}) => {
    const job = {id: `local-${Date.now()}`, status: 'queued', progress: 0, format, startFrame, endFrame, output};
    setRenderJobs((current) => [job, ...current]);
    setNotice(`Render queued · ${format.toUpperCase()} · frames ${startFrame}–${endFrame}`);
  };
  const selectLayer = (id) => { setSelectedLayer(id); sceneRef.current?.contentWindow?.postMessage({type: 'OPENMOTION_SELECT', id}, '*'); };
  const updateSelectedProp = (key, rawValue) => {
    const value = Number(rawValue);
    if (!Number.isFinite(value) || value < 0) return;
    setLayers((current) => current.map((layer) => layer.id === selected.id ? {...layer, props: {...layer.props, [key]: value}} : layer));
    const saved = JSON.parse(window.localStorage.getItem('openmotion-overrides:openmotion-demo') ?? '{}');
    window.localStorage.setItem('openmotion-overrides:openmotion-demo', JSON.stringify({version: 1, projectId: 'openmotion-demo', updatedAt: new Date().toISOString(), layers: {...(saved.layers ?? {}), [selected.id]: {...(saved.layers?.[selected.id] ?? {}), [key]: value}}}));
    setNotice(`Preview override · ${key} = ${value}`);
  };
  return (
    <main className="app-shell">
      <header className="topbar"><div className="brand-lockup"><div className="brand-mark">O</div><div><div className="brand-name">OpenMotion</div><div className="brand-subtitle">local video studio</div></div></div><div className="project-path"><span className="status-dot" /> scenes / openmotion-demo / main</div><div className="top-actions"><span className="engine-chip">HTML / GSAP</span><button className="button button-dark" onClick={() => setRenderCenterOpen(true)}>Render Center</button></div></header>
      <section className="workspace">
        <aside className="left-panel panel"><div className="panel-heading"><span>PROJECT HOME</span><span className="muted">{catalog.length}</span></div><div className="project-list">{catalog.map((project) => <button key={project.id} className={`project-mini ${project.id === 'openmotion-demo' ? 'active' : ''}`} onClick={() => setNotice(`${project.name} · ${project.driver} driver detected`)}><span className="scene-icon">◇</span><span><strong>{project.name}</strong><small>{project.driver} · {project.width} × {project.height}</small></span></button>)}</div><div className="panel-heading timeline-heading"><span>SCENES</span><button className="icon-button">+</button></div><button className="scene-card active"><span className="scene-icon">◇</span><span><strong>main</strong><small>{sceneMeta.width} × {sceneMeta.height} · {(duration / fps).toFixed(0)}s</small></span><span className="scene-menu">•••</span></button><div className="panel-heading timeline-heading"><span>LAYERS</span><span className="muted">{layers.length}</span></div><div className="layer-list">{layers.map((layer) => <button key={layer.id} className={`layer-row ${selectedLayer === layer.id ? 'selected' : ''}`} onClick={() => selectLayer(layer.id)}><span className="layer-color" style={{backgroundColor: layer.color}} /><span className="layer-type">{layer.type === 'text' ? 'T' : layer.type === 'shape' ? '◌' : '▧'}</span><span className="layer-name">{layer.label}</span><span className="layer-kebab">⋮</span></button>)}</div><div className="panel-footer"><span className="muted">DRIVER</span><span className="driver-name">HyperFrames</span><span className="driver-version">v0.10.82</span></div></aside>
        <section className="canvas-area"><div className="canvas-toolbar"><div className="toolbar-group"><span className="eyebrow">VIEWPORT</span><button className="tool-button active">Fit</button><button className="tool-button">100%</button></div><div className="toolbar-group"><span className="safe-zone">SAFE ZONES</span><span className="toolbar-divider" /><span className="resolution">{sceneMeta.width} × {sceneMeta.height}</span></div></div><div className="canvas-wrap"><div className="canvas-frame"><iframe ref={sceneRef} title="OpenMotion scene preview" src={SCENE_URL} /><div className="canvas-corner top-left" /><div className="canvas-corner top-right" /><div className="canvas-corner bottom-left" /><div className="canvas-corner bottom-right" /></div></div><div className="transport"><div className="transport-left"><button className="transport-button" onClick={() => sendFrame(frame - 1)}>‹</button><button className="play-button" onClick={() => setPlaying((value) => !value)}>{playing ? 'Ⅱ' : '▶'}</button><button className="transport-button" onClick={() => sendFrame(frame + 1)}>›</button><span className="timecode">{formatTime(frame, fps)} <span>/ 00:{String(Math.floor(duration / fps / 60)).padStart(2, '0')}:{String(Math.floor(duration / fps) % 60).padStart(2, '0')}:00</span></span></div><div className="transport-right"><span className={`connection ${sceneReady ? 'connected' : ''}`} />{sceneReady ? 'CONNECTED' : 'CONNECTING'}<span className="transport-divider" />{fps} FPS</div></div></section>
        <aside className="right-panel panel"><div className="inspector-header"><span>INSPECTOR</span><span className="inspector-target">{selected.type}</span></div><div className="selected-title"><span className="selected-symbol">{selected.type === 'text' ? 'T' : '◌'}</span><div><strong>{selected.label}</strong><small>Selected layer</small></div></div><PropertySection title="TRANSFORM"><div className="property-grid"><InputProperty label="X" value={selected.props?.x ?? 0} onChange={(value) => updateSelectedProp('x', value)} /><InputProperty label="Y" value={selected.props?.y ?? 0} onChange={(value) => updateSelectedProp('y', value)} /><InputProperty label="W" value={selected.props?.width ?? 'auto'} onChange={(value) => updateSelectedProp('width', value)} /><InputProperty label="H" value={selected.props?.height ?? 'auto'} onChange={(value) => updateSelectedProp('height', value)} /></div></PropertySection><PropertySection title="APPEARANCE"><InputProperty label="Opacity" value={selected.props?.opacity ?? 1} onChange={(value) => updateSelectedProp('opacity', value)} /><Line label="Blend" value="Normal" /><Line label="Color" value={<span className="color-value"><i style={{background: selected.color}} />{selected.color}</span>} /></PropertySection><PropertySection title="TIMING"><Line label="Start" value={`${(selected.start / fps).toFixed(2)}s`} /><Line label="Duration" value={`${(selected.duration / fps).toFixed(2)}s`} /><div className="timing-bar"><i style={{left: `${(selected.start / duration) * 100}%`, width: `${(selected.duration / duration) * 100}%`}} /></div></PropertySection><PropertySection title="SOURCE"><code>{inspected?.source ?? 'scenes/openmotion-demo/index.html'}</code><button className="open-source" onClick={() => setNotice(`Source is ${inspected?.source ?? 'scenes/openmotion-demo/index.html'}`)}>Open source ↗</button></PropertySection>{inspected && <div className="inspect-note">DOM synced · {inspected.id ?? selected.id} · preview override only</div>}</aside>
      </section>
      <section className="timeline-panel"><div className="timeline-toolbar"><div className="timeline-title"><span className="eyebrow">TIMELINE</span><strong>main</strong><span className="muted">{(duration / fps).toFixed(2)}s</span></div><div className="timeline-actions"><span className="notice">{notice}</span><button className="tool-button">−</button><span>100%</span><button className="tool-button">+</button></div></div><div className="timeline-body"><div className="timeline-labels">{layers.map((layer) => <div key={layer.id} className="timeline-label"><span style={{background: layer.color}} />{layer.label}</div>)}</div><div className="timeline-track-wrap" onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); sendFrame(((event.clientX - rect.left) / rect.width) * duration); }}><div className="ruler">{[0, 2, 4, 6, 8, 10].map((second) => <span key={second} style={{left: `${(second / (duration / fps)) * 100}%`}}>{String(second).padStart(2, '0')}s</span>)}</div><div className="track-grid">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((tick) => <i key={tick} style={{left: `${tick * 10}%` }} />)}</div>{layers.map((layer) => <div className="timeline-lane" key={layer.id}><button className={`clip ${selectedLayer === layer.id ? 'clip-active' : ''}`} onClick={(event) => { event.stopPropagation(); setSelectedLayer(layer.id); }} style={{left: `${(layer.start / duration) * 100}%`, width: `${(layer.duration / duration) * 100}%`, background: `${layer.color}22`, borderColor: layer.color}}>{layer.id === selectedLayer && <span>{layer.label}</span>}</button></div>)}<div className="playhead" style={{left: `${(frame / (duration - 1)) * 100}%`}}><span>{formatTime(frame, fps)}</span></div></div></div></section>
      {renderCenterOpen && <RenderCenter duration={duration} onClose={() => setRenderCenterOpen(false)} onQueue={queueRender} jobs={renderJobs} onCopy={copyRenderCommand} />}
      <footer className="statusbar"><span>OPENMOTION STUDIO <b>MVP</b></span><span>Local-first · deterministic · code is source of truth</span><span>⌘ K commands</span></footer>
    </main>
  );
};
const PropertySection = ({title, children}) => <div className="property-section"><div className="property-heading">{title}<span>↗</span></div>{children}</div>;
const Property = ({label, value}) => <div className="property"><span>{label}</span><strong>{value}</strong></div>;
const InputProperty = ({label, value, onChange}) => <label className="property"><span>{label}</span><input type="number" value={typeof value === 'number' ? value : ''} onChange={(event) => onChange(event.target.value)} /></label>;
const RenderCenter = ({duration, onClose, onQueue, jobs, onCopy}) => {
  const [format, setFormat] = useState('mp4');
  const [startFrame, setStartFrame] = useState(0);
  const [endFrame, setEndFrame] = useState(duration - 1);
  const [output, setOutput] = useState('out/openmotion-render.mp4');
  return <div className="render-backdrop" onClick={onClose}><section className="render-center" onClick={(event) => event.stopPropagation()}><div className="render-header"><div><span className="eyebrow">LOCAL EXPORT</span><h2>Render Center</h2></div><button className="close-button" onClick={onClose}>×</button></div><div className="render-form"><label>FORMAT<select value={format} onChange={(event) => { setFormat(event.target.value); setOutput(`out/openmotion-render.${event.target.value}`); }}><option value="mp4">MP4 / H.264</option><option value="webm">WebM</option><option value="png">PNG sequence</option></select></label><div className="render-fields"><label>START FRAME<input type="number" min="0" value={startFrame} onChange={(event) => setStartFrame(Number(event.target.value))} /></label><label>END FRAME<input type="number" min="0" value={endFrame} onChange={(event) => setEndFrame(Number(event.target.value))} /></label></div><label>OUTPUT PATH<input value={output} onChange={(event) => setOutput(event.target.value)} /></label><button className="render-submit" onClick={() => onQueue({format, startFrame, endFrame, output})}>Queue render <span>↗</span></button><button className="render-copy" onClick={onCopy}>Copy HyperFrames command</button></div><div className="render-jobs"><div className="render-jobs-title"><span>JOBS</span><span>{jobs.length} local</span></div>{jobs.length === 0 ? <p className="render-empty">No renders queued yet.</p> : jobs.map((job) => <div className="render-job" key={job.id}><span className="job-dot" /><div><strong>{job.output}</strong><small>{job.format.toUpperCase()} · frames {job.startFrame}–{job.endFrame}</small></div><span className="job-status">{job.status}</span></div>)}</div><div className="render-note">Dry-run mode · Chromium renderer is not installed</div></section></div>;
};
const Line = ({label, value}) => <div className="property-line"><span>{label}</span><strong>{value}</strong></div>;
