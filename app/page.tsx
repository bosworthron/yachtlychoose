'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';

const STORAGE_KEY = 'yacht-rock-story-v1';

const DEFAULT_PROMPTS = [
  { key: 'captainName',  label: 'CAPTAIN NAME',         help: 'A person — maybe you, maybe a friend.', placeholder: 'e.g. Dale' },
  { key: 'firstMate',   label: 'FIRST MATE NAME',       help: 'Another person along for the ride.',    placeholder: 'e.g. Big Tony' },
  { key: 'yachtName',   label: 'NAME OF THE YACHT',     help: 'Make it ridiculous.',                   placeholder: 'e.g. The Wet Mustache' },
  { key: 'adjective1',  label: 'ADJECTIVE',             help: 'Describes a feeling.',                  placeholder: 'e.g. velvety' },
  { key: 'adjective2',  label: 'ANOTHER ADJECTIVE',     help: 'Something a little weirder.',           placeholder: 'e.g. shimmering' },
  { key: 'noun',        label: 'NOUN (an object)',      help: 'Something you can hold.',               placeholder: 'e.g. trophy' },
  { key: 'pluralNoun',  label: 'PLURAL NOUN',           help: 'More than one of something.',           placeholder: 'e.g. dolphins' },
  { key: 'verbIng',     label: 'VERB ENDING IN -ING',   help: 'An action.',                            placeholder: 'e.g. yodeling' },
  { key: 'food',        label: 'A FOOD OR DRINK',       help: 'Yacht-appropriate, ideally.',           placeholder: 'e.g. shrimp cocktail' },
  { key: 'place',       label: 'A FAR-AWAY PLACE',      help: 'A real or fake location.',              placeholder: 'e.g. Aruba' },
] as const;

type WordKeys = typeof DEFAULT_PROMPTS[number]['key'];
type Words = Record<WordKeys, string>;

interface Beat {
  beat: string;
  choices: string[];
  ending: boolean;
  chosen?: string;
}

interface StoryState {
  words: Words | null;
  history: Beat[];
  current: Beat | null;
}

// ─── API ────────────────────────────────────────────────────────────────────

async function generateBeat(
  words: Words,
  history: Beat[],
  lastChoice: string | null,
  beatCount: number,
  forceEnding = false,
): Promise<Beat> {
  const res = await fetch('/api/story', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ words, history, lastChoice, beatCount, forceEnding }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Something went sideways.');
  }
  return res.json();
}

// ─── MUSIC PLAYER ────────────────────────────────────────────────────────────

function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const start = () => {
      if (!started && audioRef.current) {
        audioRef.current.volume = 0.2;
        audioRef.current.play().catch(() => {});
        setStarted(true);
      }
    };
    document.addEventListener('click', start, { once: true });
    return () => document.removeEventListener('click', start);
  }, [started]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!started && audioRef.current) {
      audioRef.current.volume = 0.2;
      audioRef.current.play().catch(() => {});
      setStarted(true);
    }
    if (audioRef.current) {
      audioRef.current.muted = !muted;
    }
    setMuted(m => !m);
  };

  return (
    <>
      <audio ref={audioRef} src="/HarborSide.mp3" loop preload="auto" />
      <button className="music-toggle" onClick={toggle} title={muted ? 'Unmute music' : 'Mute music'}>
        <span className="music-icon">{muted ? '🔇' : '🎵'}</span>
        <span className="music-label">{muted ? 'MUTED' : 'MUSIC'}</span>
      </button>
    </>
  );
}

// ─── BACKGROUND ─────────────────────────────────────────────────────────────

function Background() {
  return (
    <>
      <div className="sky" />
      <div className="sun" />
      <div className="grid-bg" />
      <div className="ocean" />
      <svg className="palm l" viewBox="0 0 140 280" aria-hidden="true">
        <path fill="#0a0120" d="M68 280 L62 110 L74 110 L72 280 Z"/>
        <g fill="#0a0120">
          <path d="M68 110 C20 95 8 70 4 50 C30 60 56 80 70 100 Z"/>
          <path d="M70 108 C110 90 130 65 138 40 C112 56 86 80 72 102 Z"/>
          <path d="M68 112 C30 130 14 160 8 188 C40 168 60 140 72 116 Z"/>
          <path d="M70 112 C108 132 124 160 132 190 C100 168 84 140 72 116 Z"/>
          <circle cx="64" cy="106" r="4"/><circle cx="74" cy="108" r="4"/><circle cx="60" cy="100" r="3"/>
        </g>
      </svg>
      <svg className="palm r" viewBox="0 0 140 280" aria-hidden="true">
        <path fill="#0a0120" d="M68 280 L62 110 L74 110 L72 280 Z"/>
        <g fill="#0a0120">
          <path d="M68 110 C20 95 8 70 4 50 C30 60 56 80 70 100 Z"/>
          <path d="M70 108 C110 90 130 65 138 40 C112 56 86 80 72 102 Z"/>
          <path d="M68 112 C30 130 14 160 8 188 C40 168 60 140 72 116 Z"/>
          <path d="M70 112 C108 132 124 160 132 190 C100 168 84 140 72 116 Z"/>
        </g>
      </svg>
      <div className="scan" />
      <div className="vignette" />
    </>
  );
}

// ─── HEADER ─────────────────────────────────────────────────────────────────

const DONATE_URL = 'https://donate.m4kamerica.com/grower/ronald-bosworth';

function Header() {
  return (
    <header>
      <div className="super">M4K • Omaha • May 2026 Campaign</div>
      <h1 className="title">Sunset Cruise</h1>
      <div className="subtitle">A Yacht Rock Choose-Your-Own-Adventure</div>
      <div className="credits">For the kids <span className="heart">♥</span> Mustaches for Kids</div>
      <div className="donate-wrap">
        <a className="btn gold donate-btn" href={DONATE_URL} target="_blank" rel="noopener noreferrer">
          ⚓ KEEP THE YACHT AFLOAT — DONATE
        </a>
        <div className="donate-sub">Every dollar grows a mustache for a kid in Omaha.</div>
      </div>
    </header>
  );
}

// ─── MARQUEE ─────────────────────────────────────────────────────────────────

function Marquee() {
  const items = [
    'SMOOTH SAILING','PIÑA COLADAS ON DECK','SUNSET DEPARTURE 7:42 PM','CAPTAINS HAT REQUIRED',
    'NO SHOES NO SHIRT NO PROBLEM','MUSTACHE WAX PROVIDED','DOLPHIN ESCORT GUARANTEED','TIPPING ENCOURAGED',
  ];
  const row = [...items, ...items];
  return (
    <div className="marquee">
      <div className="marquee-track">
        {row.map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
}

// ─── MAD LIBS FORM ────────────────────────────────────────────────────────────

function MadLibsForm({ initial, onStart }: { initial: Words | null; onStart: (w: Words) => void }) {
  const [vals, setVals] = useState<Words>(() => {
    const out = {} as Words;
    DEFAULT_PROMPTS.forEach(p => { out[p.key] = (initial?.[p.key]) ?? ''; });
    return out;
  });
  const allFilled = DEFAULT_PROMPTS.every(p => vals[p.key].trim().length > 0);

  return (
    <div className="panel">
      <div className="panel-tag">◆ STEP 1 — CAST YOUR STORY</div>
      <div className="donor-note">
        Thanks for donating! Drop a few words below and we&rsquo;ll set sail. The more <b>ridiculous</b> the better.
      </div>
      <div className="grid2">
        {DEFAULT_PROMPTS.map(p => (
          <div key={p.key}>
            <label>{p.label}</label>
            <div className="help">{p.help}</div>
            <input
              type="text"
              placeholder={p.placeholder}
              value={vals[p.key]}
              onChange={e => setVals(v => ({ ...v, [p.key]: e.target.value }))}
              maxLength={40}
            />
          </div>
        ))}
      </div>
      <div className="toolbar" style={{ marginTop: 22 }}>
        <div className="meta">{allFilled ? '◉ READY TO SAIL' : '○ FILL ALL FIELDS TO BEGIN'}</div>
        <button className="btn" disabled={!allFilled} onClick={() => onStart(vals)}>
          ► START THE CRUISE
        </button>
      </div>
    </div>
  );
}

// ─── LYRIC SPLITTER ───────────────────────────────────────────────────────────

function LyricSplitter({ text }: { text: string }) {
  const parts = useMemo(() => {
    const out: Array<{ type: 'text' | 'lyric'; value: string }> = [];
    const re = /<<lyric>>([\s\S]*?)<<endlyric>>/g;
    let last = 0, m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
      out.push({ type: 'lyric', value: m[1].trim() });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
    return out;
  }, [text]);

  return (
    <>
      {parts.map((p, i) => {
        if (p.type === 'lyric') {
          return (
            <span
              className="lyric"
              key={i}
              dangerouslySetInnerHTML={{ __html: '♪ ' + p.value }}
            />
          );
        }
        return <span key={i}>{p.value}</span>;
      })}
    </>
  );
}

// ─── STORY VIEW ───────────────────────────────────────────────────────────────

interface StoryViewProps {
  words: Words;
  history: Beat[];
  current: Beat | null;
  loading: boolean;
  error: string | null;
  onChoose: (c: string) => void;
  onEndStory: () => void;
  onRestart: () => void;
  onShowFull: () => void;
  onRetry: () => void;
}

function StoryView({ words, history, current, loading, error, onChoose, onEndStory, onRestart, onShowFull, onRetry }: StoryViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && (current || loading)) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [current, loading]);

  return (
    <>
      <div className="panel">
        <div className="panel-tag">◆ THE STORY SO FAR</div>
        <div className="story" ref={scrollRef}>
          {history.map((h, i) => (
            <div className="beat" key={i}>
              <div className="num">▸ Beat {i + 1}</div>
              {h.chosen ? <div className="choice-taken">You chose: {h.chosen}</div> : null}
              <div><LyricSplitter text={h.beat} /></div>
            </div>
          ))}
          {current ? (
            <div className="beat">
              <div className="num">▸ Beat {history.length + 1}{current.ending ? ' — THE END' : ''}</div>
              <div><LyricSplitter text={current.beat} /></div>
            </div>
          ) : null}
          {loading ? (
            <div className="loading">
              <span className="equalizer"><span/><span/><span/><span/><span/></span>
              <span>NARRATOR IS TYPING<span className="dots"/></span>
            </div>
          ) : null}
          {error ? (
            <div style={{ marginTop: 14 }}>
              <div className="err">⚠ {error}</div>
              <button className="btn ghost" style={{ marginTop: 8 }} onClick={onRetry}>↻ Try Again</button>
            </div>
          ) : null}
        </div>
      </div>

      {current && !current.ending && !loading && !error ? (
        <div className="panel">
          <div className="panel-tag">{history.length >= 4 ? '◆ HOW DOES THE CRUISE END?' : '◆ WHAT HAPPENS NEXT?'}</div>
          {history.length >= 4 ? <div className="final-chapter-note">FINAL CHAPTER — choose your ending.</div> : null}
          <div className="choices">
            {current.choices.map((c, i) => (
              <button className="choice" key={i} onClick={() => onChoose(c)}>
                <span className="marker">{String.fromCharCode(65 + i)}</span>
                <span>{c}</span>
              </button>
            ))}
            <button className="choice choice-end" onClick={onEndStory}>
              <span className="marker marker-end">■</span>
              <span>End the cruise here.</span>
            </button>
          </div>
        </div>
      ) : null}

      {current && current.ending ? (
        <div className="panel ending">
          <div className="panel-tag">◆ FIN</div>
          <h2>Roll Credits</h2>
          <p>The cruise is complete. Smooth sailing, donor.</p>
          <div className="toolbar" style={{ justifyContent: 'center' }}>
            <button className="btn gold" onClick={onShowFull}>📖 Read the Whole Story</button>
            <button className="btn cyan" onClick={onRestart}>↻ Start a New Cruise</button>
          </div>
        </div>
      ) : null}

      <div className="toolbar">
        <div className="meta">
          ◉ CAPTAIN: {words.captainName} &nbsp;•&nbsp; YACHT: {words.yachtName} &nbsp;•&nbsp; BEAT {history.length + (current ? 1 : 0)}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn ghost" onClick={onShowFull}>📖 Full Story</button>
          <button className="btn ghost" onClick={onRestart}>↻ Restart</button>
        </div>
      </div>
    </>
  );
}

// ─── FULL STORY MODAL ─────────────────────────────────────────────────────────

function FullStoryModal({ words, beats, onClose }: { words: Words; beats: Beat[]; onClose: () => void }) {
  const text = useMemo(() => {
    let out = `SUNSET CRUISE\nA Yacht Rock Choose-Your-Own-Adventure\nMustaches for Kids • Omaha • May 2026\n\n`;
    out += `CAST:\n`;
    Object.entries(words).forEach(([k, v]) => { out += `  ${k}: ${v}\n`; });
    out += `\n` + '═'.repeat(60) + '\n\n';
    beats.forEach((b, i) => {
      out += `── BEAT ${i + 1} ──\n`;
      if (b.chosen) out += `(Choice taken: ${b.chosen})\n\n`;
      const clean = b.beat
        .replace(/<<lyric>>([\s\S]*?)<<endlyric>>/g, (_, l) =>
          '\n  ♪ ' + l.replace(/<\/?i>/g, '*') + '\n',
        )
        .trim();
      out += clean + '\n\n';
    });
    return out;
  }, [words, beats]);

  const copy = () => navigator.clipboard?.writeText(text);
  const download = () => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunset-cruise-${(words.captainName || 'donor').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="panel" onClick={e => e.stopPropagation()}>
        <div className="panel-tag">◆ THE COMPLETE LOG</div>
        <pre>{text}</pre>
        <div className="toolbar" style={{ marginTop: 14 }}>
          <div className="meta">{beats.length} beats • {text.length.toLocaleString()} chars</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn ghost" onClick={copy}>⎘ Copy Text</button>
            <button className="btn cyan" onClick={download}>↓ Download .txt</button>
            <button className="btn" onClick={onClose}>✕ Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, setState] = useState<StoryState>(() => {
    if (typeof window === 'undefined') return { words: null, history: [], current: null };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (saved?.words) return saved;
    } catch {}
    return { words: null, history: [], current: null };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const requestBeat = useCallback(async (words: Words, history: Beat[], lastChoice: string | null, forceEnding = false) => {
    setLoading(true);
    setError(null);
    try {
      const beat = await generateBeat(words, history, lastChoice, history.length, forceEnding);
      setState(s => ({ ...s, current: beat }));
    } catch (e) {
      setError((e as Error).message || 'Something went sideways.');
    } finally {
      setLoading(false);
    }
  }, []);

  const start = (words: Words) => {
    setState({ words, history: [], current: null });
    requestBeat(words, [], null);
  };

  const choose = (choice: string) => {
    if (!state.current) return;
    const newHistory: Beat[] = [...state.history, { ...state.current, chosen: choice }];
    setState(s => ({ ...s, history: newHistory, current: null }));
    requestBeat(state.words!, newHistory, choice, state.history.length >= 4);
  };

  const endStory = () => {
    if (!state.current) return;
    const newHistory: Beat[] = [...state.history, { ...state.current, chosen: 'End the cruise here.' }];
    setState(s => ({ ...s, history: newHistory, current: null }));
    requestBeat(state.words!, newHistory, null, true);
  };

  const retry = () => {
    const last = state.history[state.history.length - 1];
    requestBeat(state.words!, state.history, last?.chosen ?? null);
  };

  const restart = () => {
    if (!confirm('Start a brand new cruise? Your current story will be cleared.')) return;
    setState({ words: null, history: [], current: null });
    setError(null);
  };

  const allBeats: Beat[] = state.current
    ? [...state.history, { ...state.current, chosen: undefined }]
    : state.history;

  return (
    <>
      <Background />
      <MusicPlayer />
      <div className="stage">
        <Header />
        <Marquee />
        {!state.words ? (
          <MadLibsForm initial={null} onStart={start} />
        ) : (
          <StoryView
            words={state.words}
            history={state.history}
            current={state.current}
            loading={loading}
            error={error}
            onChoose={choose}
            onEndStory={endStory}
            onRestart={restart}
            onShowFull={() => setShowFull(true)}
            onRetry={retry}
          />
        )}
        {showFull && state.words ? (
          <FullStoryModal
            words={state.words}
            beats={allBeats}
            onClose={() => setShowFull(false)}
          />
        ) : null}
        <footer>
          ★ <span className="neon">MUSTACHES FOR KIDS</span> • OMAHA • SMOOTH SOUNDS FOR A GOOD CAUSE ★
          <div style={{ marginTop: 8 }}>
            <a className="footer-donate" href={DONATE_URL} target="_blank" rel="noopener noreferrer">
              The mustache doesn&rsquo;t grow itself &mdash; donate here.
            </a>
          </div>
        </footer>
      </div>
    </>
  );
}
