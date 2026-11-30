'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Check, Code2, GraduationCap } from 'lucide-react';
import { days, phases, projects } from './curriculum';
import { labs } from './labs';
import { capstones } from './capstones';
import CodeLab from './CodeLab';
import NarratedLesson from '../watch/NarratedLesson';
import { embedLink } from '../watch/video-data';
import './engineering.css';
import DecemberRoadmap from './DecemberRoadmap';
import { courseVideos } from './course-videos';

const storageKey = 'success-academy-engineering-v1';
const empty = { results: {}, notes: {}, applications: [], evidence: {}, reviews: {} };
const media = {
  1: ['j_JuhAWlEaI', 0, 'Python fundamentals'],
  6: ['dpoMEcXjVH8', 108, 'Getting started with n8n'],
  8: ['GIZzRGYpCbM', 12142, 'HTTP integration in n8n'],
  11: ['YmYNiMH8uQQ', 595, 'HighLevel contacts and opportunities'],
  14: ['Zy7EXDONlTY', 7583, 'Structured outputs'],
  15: ['Zy7EXDONlTY', 12428, 'Function tools'],
  23: ['Zy7EXDONlTY', 23427, 'LangGraph'],
  24: ['j4sNAwrx3kc', 9700, 'MCP'],
  28: ['Zy7EXDONlTY', 60857, 'Retrieval and RAG'],
  36: ['Zy7EXDONlTY', 45829, 'Agent checkpoints and human approval'],
  56: ['Zy7EXDONlTY', 17377, 'Multi-agent systems'],
};
const references = [
  ['Python tutorial', 'https://docs.python.org/3/tutorial/'],
  ['JavaScript guide', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'],
  ['GraphQL learning guide', 'https://graphql.org/learn/'],
  ['n8n documentation', 'https://docs.n8n.io/'],
  ['Make Help Center', 'https://help.make.com/'],
  ['Zapier Help Center', 'https://help.zapier.com/'],
  ['HighLevel Help Center', 'https://help.gohighlevel.com/'],
  ['LangGraph documentation', 'https://docs.langchain.com/oss/python/langgraph/overview'],
  ['MCP documentation', 'https://modelcontextprotocol.io/'],
  ['FastAPI tutorial', 'https://fastapi.tiangolo.com/tutorial/'],
  ['PostgreSQL documentation', 'https://www.postgresql.org/docs/'],
  ['Supabase documentation', 'https://supabase.com/docs'],
  ['Redis documentation', 'https://redis.io/docs/latest/'],
  ['Vapi documentation', 'https://docs.vapi.ai/'],
  ['ElevenLabs documentation', 'https://elevenlabs.io/docs'],
  ['Docker documentation', 'https://docs.docker.com/'],
  ['Next.js documentation', 'https://nextjs.org/docs'],
];
const interviews = [
  ['The CRM records two opportunities for one webhook. Walk me through diagnosis and a durable fix.', ['event ID', 'unique constraint', 'transaction', 'retry', 'test']],
  ['Your RAG system confidently cites an outdated policy. How do you find and prevent the problem?', ['version', 'filter', 'citations', 'evaluation', 'abstain']],
  ['A voice workflow hears the wrong phone number. How do you handle the failure and evaluate the fix?', ['confirm', 'fallback', 'consent', 'transcription', 'test']],
  ['How would you design a multi-tenant agent that can draft, but cannot send, customer emails?', ['authorization', 'tenant', 'approval', 'audit', 'scope']],
];

function Tutor({ lesson }) {
  const [access, setAccess] = useState('');
  const [mode, setMode] = useState('explain');
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  useEffect(() => {
    try { setAccess(sessionStorage.getItem('academy-agent-access') || ''); } catch {}
  }, []);
  async function send(event) {
    event.preventDefault();
    if (pending || !message.trim()) return;
    setPending(true);
    setStatus('');
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-tutor-access': access },
        body: JSON.stringify({ track: 'engineering', day: lesson.day, topic: lesson.title, mode, message, history }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(result.message || 'Tutor unavailable.');
        return;
      }
      setHistory([...history, {role:'user', content:message}, {role:'assistant', content:result.reply}].slice(-8));
      setMessage('');
    } catch {
      setStatus('Could not connect to the tutor.');
    } finally { setPending(false); }
  }
  return <form onSubmit={send} className="engStack">
    <h3>Talk to the AI teaching assistant</h3>
    <label>Access code<input type="password" value={access} onChange={e => {
      setAccess(e.target.value);
      try { sessionStorage.setItem('academy-agent-access', e.target.value); } catch {}
    }}/></label>
    <label>Session mode<select value={mode} onChange={e => { setMode(e.target.value); setHistory([]); }} disabled={pending}>
      {['explain','socratic','quiz','debug','review','project','interview'].map(option => <option key={option}>{option}</option>)}
    </select></label>
    {history.map(({role, content}, i) => <p className="engReply" key={i}><strong>{role === 'user' ? 'You' : 'Tutor'}</strong><br/>{content}</p>)}
    <label>Your question<textarea maxLength={3500} value={message} onChange={e => setMessage(e.target.value)} /></label>
    <button disabled={pending || !message.trim()}>{pending ? 'Waiting for tutor…' : 'Send question'}</button>
    {status && <p role="status">{status}</p>}
  </form>;
}

function Career({ progress, update }) {
  const [draft, setDraft] = useState({ organization:'', role:'', channel:'Job', status:'Research', next:'' });
  const [round, setRound] = useState(0);
  const [response, setResponse] = useState('');
  const [review, setReview] = useState(false);
  const [question, rubric] = interviews[round];
  function add(event) {
    event.preventDefault();
    if (!draft.organization.trim() || !draft.role.trim()) return;
    update(previous => ({ ...previous, applications: [...previous.applications, { ...draft, id: crypto.randomUUID() }] }));
    setDraft({ ...draft, organization:'', role:'', next:'' });
  }
  function change(id, fields) {
    update(previous => ({ ...previous, applications: previous.applications.map(item => item.id === id ? {...item, ...fields} : item) }));
  }
  return <div className="engStack">
    <article className="engCard">
      <h2>Interview simulator</h2>
      <p>{question}</p>
      <label>Your answer<textarea value={response} onChange={e => { setResponse(e.target.value); setReview(false); }} /></label>
      <button onClick={() => setReview(true)} disabled={!response.trim()}>Compare with rubric</button>{' '}
      <button onClick={() => { setRound((round + 1) % interviews.length); setResponse(''); setReview(false); }}>Next question</button>
      {review && <div aria-live="polite"><p>Review whether your answer explains each point with a concrete example. The indicators match wording only.</p><ul>
        {rubric.map(term => <li key={term}>{response.toLowerCase().includes(term) ? 'Mentioned' : 'Revisit'} — {term}</li>)}
      </ul></div>}
    </article>
    <article className="engCard">
      <h2>Applications and Upwork leads</h2>
      <p>Target AI Automation Specialist, n8n Automation Developer, Junior AI Engineer, and AI Integration Developer roles.</p>
      <form className="engForm" onSubmit={add}>
        <label>Organization<input required value={draft.organization} onChange={e => setDraft({...draft, organization:e.target.value})}/></label>
        <label>Role or project<input required value={draft.role} onChange={e => setDraft({...draft, role:e.target.value})}/></label>
        <label>Channel<select value={draft.channel} onChange={e => setDraft({...draft, channel:e.target.value})}><option>Job</option><option>Upwork</option><option>Direct freelance</option></select></label>
        <label>Next action<input value={draft.next} onChange={e => setDraft({...draft, next:e.target.value})}/></label>
        <button>Add opportunity</button>
      </form>
      {progress.applications.map(item => <div className="engApplication" key={item.id}>
        <strong>{item.organization} · {item.role}</strong><small>{item.channel}</small>
        <label>Status<select value={item.status} onChange={e => change(item.id,{status:e.target.value})}>{['Research','Applied','Interview','Offer','Closed'].map(option => <option key={option}>{option}</option>)}</select></label>
        <label>Next action<input value={item.next} onChange={e => change(item.id,{next:e.target.value})}/></label>
      </div>)}
    </article>
    <article className="engCard">
      <h2>Prepare your profile and proposal</h2>
      <dl>
        <dt>Resume</dt><dd>For each relevant build, name the workflow, technology, test result and business outcome. Add a GitHub or demo link.</dd>
        <dt>LinkedIn</dt><dd>Position yourself as an AI Automation & Integration Engineer. Feature one CRM integration demo and one document assistant with an evaluation report.</dd>
        <dt>GitHub</dt><dd>Pin your strongest repositories. Provide setup commands, a system diagram, fixture data, tests, and known limitations.</dd>
        <dt>Upwork</dt><dd>Open with a diagnosis of the buyer’s workflow, show one relevant artifact, ask about their provider and exception cases, and propose a scoped, testable milestone.</dd>
      </dl>
    </article>
  </div>;
}

export default function Engineering() {
  const [selected, setSelected] = useState(1);
  const [view, setView] = useState('Study');
  const [query, setQuery] = useState('');
  const [openedPhase, setOpenedPhase] = useState(0);
  const [progress, setProgress] = useState(empty);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [week, setWeek] = useState(1);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const lesson = days[selected - 1];
  const completed = days.filter(day => progress.results[day.day]?.complete).length;
  const missed = days.filter(day => progress.results[day.day]?.missed);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (stored) setProgress({ ...empty, ...stored });
    } catch { setStorageError(true); }
    function readDay() {
      const value = Number(new URLSearchParams(location.search).get('day'));
      if (Number.isInteger(value) && value >= 1 && value <= days.length) {
        setSelected(value);
        setOpenedPhase(Math.floor((value - 1) / 30));
      } else {
        setSelected(1);
        setOpenedPhase(0);
      }
    }
    readDay();
    window.addEventListener('popstate', readDay);
    setReady(true);
    return () => window.removeEventListener('popstate', readDay);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { setStorageError(true); }
  }, [progress, ready]);
  function choose(day) {
    const url = new URL(location.href);
    url.searchParams.set('day', day);
    if (url.href !== location.href) history.pushState(null, '', url);
    setSelected(day);
    setShowCurriculum(false);
    setOpenedPhase(Math.floor((day - 1) / 30));
    setView('Study');
  }
  function record(day, result) {
    setProgress(previous => ({ ...previous, results: { ...previous.results, [day]: { ...previous.results[day], ...result } } }));
  }
  const weekDays = days.slice((week - 1) * 7, week * 7);
  const weekResult = progress.reviews[week] || {};
  return <main className="engineering">
    <header className="engHeader">
      <Link href="/"><ArrowLeft size={16}/> Success Academy</Link>
      <span><GraduationCap size={18}/> Engineering Academy</span>
    </header>
    <div className="engHero">
      <div><p>AI AUTOMATION & INTEGRATION</p><h1>AI Engineering Career Academy</h1>
      <p>Start with the December 2026 accelerator. Prepare your January 1 job launch, then progress through agentic AI, production engineering and solutions architecture through May 29, 2027.</p></div>
      <div className="engHeroProgress"><strong>{completed} / {days.length}</strong><span>lessons completed</span><progress value={completed} max={days.length}/></div>
    </div>
    {storageError && <p role="status">This browser reported a storage error. Progress may be unavailable after reload.</p>}
    <nav className="engTabs engNav" aria-label="Engineering academy tools">{['Study','December Roadmap','Assessments','Portfolio','Career','Resources'].map(tab => <button key={tab} aria-pressed={view === tab} onClick={() => setView(tab)}>{tab}</button>)}</nav>
    {view === 'December Roadmap' && <DecemberRoadmap/>}
    {view === 'Study' && <div className="engClassroom">
      <button className="engCurriculumToggle" aria-expanded={showCurriculum} aria-controls="eng-syllabus" onClick={() => setShowCurriculum(!showCurriculum)}><BookOpen size={17}/> {showCurriculum ? 'Hide curriculum' : 'Browse curriculum'} · Day {selected}</button>
      <aside id="eng-syllabus" className={'engCard engSyllabus' + (showCurriculum ? ' engSyllabusOpen' : '')} aria-label="Curriculum">
        <h2><BookOpen size={19}/> Curriculum</h2>
        <label>Find a lesson<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search topics" /></label>
        {phases.map(([name,start,end], i) => {
          const filtered = days.slice(start-1,end).filter(day => day.title.toLowerCase().includes(query.trim().toLowerCase()));
          return filtered.length > 0 && <div key={name}>
            <button className="engPhase" onClick={() => setOpenedPhase(i === openedPhase ? -1 : i)} aria-expanded={i === openedPhase || !!query}>{name}<small>Days {start}–{end}</small></button>
            {(i === openedPhase || query) && <ol start={start}>{filtered.map(day => <li key={day.day}><button className="engDay" aria-current={day.day === selected ? 'step' : undefined} onClick={() => choose(day.day)}><span>{day.day}. {day.title}</span>{progress.results[day.day]?.complete && <Check size={16} aria-label="Complete"/>}</button></li>)}</ol>}
          </div>;
        })}
      </aside>
      <Lesson key={selected} lesson={lesson} progress={progress} record={record} choose={choose} setProgress={setProgress}/>
    </div>}
    {view === 'Assessments' && <article className="engCard engStack">
      <h2>Weekly competency exam</h2>
      <label>Week<select value={week} onChange={e => setWeek(Number(e.target.value))}>{Array.from({length:Math.ceil(days.length / 7)}, (_, i) => <option key={i} value={i + 1}>Week {i + 1}</option>)}</select></label>
      {weekDays.map(day => <fieldset key={day.day}>
        <legend>Day {day.day} · {day.title}</legend><p>{day.question}</p>
        {options(day).map(answer => <label key={answer} className="engOption"><input type="radio" name={'exam-' + day.day} checked={weekResult[day.day] === answer} onChange={() => setProgress(previous => ({...previous, reviews:{...previous.reviews, [week]:{ ...weekResult, graded:false, [day.day]:answer }}}))}/>{answer}</label>)}
        {weekResult.graded && <p>{weekResult[day.day] === day.correct ? 'Correct' : 'Revisit this lesson'}</p>}
      </fieldset>)}
      <button disabled={weekDays.some(day => !weekResult[day.day])} onClick={() => setProgress(previous => {
        const results = { ...previous.results };
        for (const day of weekDays) results[day.day] = { ...results[day.day], missed: weekResult[day.day] !== day.correct };
        return {...previous, results, reviews:{...previous.reviews, [week]:{...weekResult, graded:true}}};
      })}>Grade exam</button>
      {weekResult.graded && <p role="status">Score {weekDays.filter(day => weekResult[day.day] === day.correct).length} / {weekDays.length}</p>}
      <h3>Revision queue</h3>
      {missed.length ? missed.map(day => <button key={day.day} onClick={() => choose(day.day)}>Day {day.day} · {day.title}</button>) : <p>Missed questions appear here after grading.</p>}
    </article>}
    {view === 'Portfolio' && <div className="engProjects">{projects.map(([title,day,brief]) => <article className="engCard" key={title}>
      <small>DAY {day} · {day === 20 ? "OPTIONAL DECEMBER BUILD" : day <= 30 ? "DECEMBER CAPSTONE" : "MILESTONE"}</small><h2>{title}</h2><p>{brief}</p>
      <p>Submit a runnable or recorded demo, setup notes, a failure test and an explanation of one design decision.</p>
      <label>Evidence link or notes<textarea value={progress.evidence[day] || ''} onChange={e => { const value = e.target.value; setProgress(previous => ({...previous,evidence:{...previous.evidence,[day]:value}})); }}/></label>
      {capstones[day] && <CapstoneReference reference={capstones[day]}/>}
      <button onClick={() => choose(day)}>Open milestone <ArrowRight size={15}/></button>
    </article>)}</div>}
    {view === 'Career' && <Career progress={progress} update={setProgress}/>}
    {view === 'Resources' && <article className="engCard">
      <h2>Course videos and practice</h2>
      <ol className="engStack">{courseVideos.map(([day, author, title, video, exercise, reference]) => <li key={video}>
        <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer">{title}</a>
        <p>{author} · Day {day}. {exercise}</p>
        {reference && <p><a href={reference[1]} target="_blank" rel="noreferrer">{reference[0]}</a></p>}
        <button type="button" onClick={() => choose(day)}>Open Day {day}</button>
      </li>)}</ol>
      <h3>Reference library and cheat sheets</h3>
      <ul className="engReferences">{references.map(([title,url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}</ul>
      <h3>Integration checklist</h3><p>Validate input, authenticate the caller, set deadlines, classify errors, retry only transient failures, and make write operations idempotent.</p>
      <h3>Agent release checklist</h3><p>Bound tools and budgets, define human approval and fallback, evaluate against a holdout set, trace actions, and rehearse rollback.</p>
      <Link href="/resources">Open the academy’s full Resources Hub</Link>
    </article>}
  </main>;
}

function CapstoneReference({ reference }) {
  return <details className="engCapstone">
    <summary>Reference implementation and tests</summary>
    <p>{reference.description}</p>
    <a download={reference.file} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(reference.code)}>Download {reference.file}</a>
    <pre><code>{reference.code}</code></pre>
  </details>;
}

function options(day) {
  return day.day % 2 ? [day.distractor, day.correct] : [day.correct, day.distractor];
}

function Lesson({ lesson, progress, record, choose, setProgress }) {
  const [panel, setPanel] = useState('Lesson');
  const [video, setVideo] = useState(false);
  const [answer, setAnswer] = useState('');
  const { day, title, date, scenario, concept, lab, bug, question, correct, walkthrough, steps } = lesson;
  const result = progress.results[day] || {};
  const dailyVideos = courseVideos.filter(([lessonDay]) => lessonDay === day);
  const primaryVideo = dailyVideos[0];
  const source = media[day] || (primaryVideo && [primaryVideo[3], 0, primaryVideo[2]]);
  return <article className="engCard engLesson">
    <header className="engLessonHeader"><p className="engKicker">Day {day} · {date}</p><h2>{title}</h2><p>{scenario}</p></header>
    <nav className="engTabs" aria-label="Lesson steps">{['Lesson','Tutorial','Lab','Quiz','Notes','Tutor'].map(tab => <button key={tab} aria-pressed={panel === tab} onClick={() => setPanel(tab)}>{tab}</button>)}</nav>
    {panel === 'Lesson' && <>
      <h3>Core concept</h3><p>{concept}</p><h3>Worked example</h3><p>{walkthrough}</p>
      <h3>{day <= 30 ? 'Four-hour study plan' : 'Suggested study plan'}</h3>
      <ol><li>45 min · Study the concept and explain it from memory.</li><li>45 min · Work through an example using the tutorial or reference material.</li><li>105 min · Complete the lab, including at least one failure case.</li><li>45 min · Take the quiz, log the evidence, and explain a trade-off aloud.</li></ol>
      <details><summary>Flashcard · Reveal the debugging clue</summary><p>{bug}</p></details>
    </>}
    {panel === 'Tutorial' && <>
      {source && <section>
        <h3>{source[2]}</h3>
        {video ? <iframe className="engVideo" src={embedLink(source[0],source[1])} title={source[2]} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/> : <button onClick={() => setVideo(true)}>Play tutorial</button>}
        <p><a href={'https://www.youtube.com/watch?v='+source[0]+'&t='+source[1]} target="_blank" rel="noreferrer">Open original video</a></p>
      </section>}
      {dailyVideos.map(([, author, title, videoId, exercise, reference]) => <section key={videoId}>
        <h3>{title} · {author}</h3>
        <p>{exercise}</p>
        {videoId !== source?.[0] && <p><a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">Watch on YouTube</a></p>}
        {reference && <p><a href={reference[1]} target="_blank" rel="noreferrer">{reference[0]}</a></p>}
      </section>)}
      <h3>Narrated tutorial</h3>
      <NarratedLesson course="engineering" day={day} title={title} detail={{goal:concept, sim:walkthrough, tasks:steps}} />
      <h3>Follow along</h3><ol className="engSteps">{steps.map(step => <li key={step}>{step}</li>)}</ol>
    </>}
    {panel === 'Lab' && <>
      <h3><Code2 size={18}/> Practical assignment</h3><p>{lab}</p>
      <ol className="engSteps">{steps.map(step => <li key={step}>{step}</li>)}</ol><h3>Debugging challenge</h3><p>{bug}</p>
      <p>Save the fixture, expected result, actual result and a short explanation in Notes. Use synthetic records and sandbox credentials.</p>
      {capstones[day] && <CapstoneReference reference={capstones[day]}/>}
      {labs[day] && <CodeLab lab={labs[day]} onPass={() => record(day,{code:true, complete:!!result.quiz || !!result.complete})}/>}
    </>}
    {panel === 'Quiz' && <>
      <h3>Knowledge check</h3><p>{question}</p>
      {options(lesson).map(option => <label className="engOption" key={option}><input type="radio" name="lesson-answer" checked={answer === option} onChange={() => setAnswer(option)}/>{option}</label>)}
      <button disabled={!answer} onClick={() => record(day, {complete:result.complete || (answer === correct && (!labs[day] || result.code)), missed:answer !== correct, quiz:answer === correct})}>Check answer</button>
      {result.quiz !== undefined && <p role="status">{result.quiz ? result.complete ? 'Correct. Lesson completed.' : 'Correct. Pass the coding exercise to finish this lesson.' : 'Review the core concept, then try again.'}</p>}
    </>}
    {panel === 'Notes' && <label>Lab evidence and study notes<textarea value={progress.notes[day] || ''} onChange={e => { const value = e.target.value; setProgress(previous => ({...previous, notes:{...previous.notes,[day]:value}})); }}/></label>}
    {panel === 'Tutor' && <Tutor lesson={lesson}/>}
    <footer className="engPager"><button disabled={day === 1} onClick={() => choose(day - 1)}><ArrowLeft size={15}/> Previous</button><button disabled={day === days.length} onClick={() => choose(day + 1)}>Next day <ArrowRight size={15}/></button></footer>
  </article>;
}
