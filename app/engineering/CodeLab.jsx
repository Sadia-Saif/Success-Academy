'use client';
import { useEffect, useRef, useState } from 'react';

const runner = `
onmessage = async ({ data }) => {
  const output = [];
  try {
    if (data.language.startsWith('Python')) {
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
      const py = await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
      py.setStdout({batched: text => output.push(text)});
      await py.runPythonAsync(data.code);
    } else {
      const console = {log: (...args) => output.push(args.join(' '))};
      await new Function('console', data.code)(console);
    }
    postMessage({output: output.join('\\n')});
  } catch (error) {
    postMessage({output: String(error), error: true});
  }
};`;

export default function CodeLab({ lab, onPass }) {
  const [language, prompt, starter, expected, tests] = lab;
  const [code, setCode] = useState(starter);
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const frame = useRef(null);
  const cleanup = useRef(null);
  const timeout = useRef(null);
  useEffect(() => () => {
    cleanup.current?.();
    clearTimeout(timeout.current);
  }, []);

  function run() {
    const token = crypto.randomUUID();
    const sandbox = frame.current;
    setRunning(true);
    setOutput('');
    function remove() {
      clearTimeout(timeout.current);
      window.removeEventListener('message', receive);
      sandbox.removeAttribute('srcdoc');
    }
    function finish(text) {
      remove();
      setOutput(text);
      setRunning(false);
    }
    function receive(event) {
      if (event.source !== sandbox.contentWindow || event.data?.token !== token) return;
      const { output, error } = event.data;
      if (typeof output !== 'string') return;
      const passed = !error && output.trim() === expected;
      if (passed) onPass();
      finish(output + (passed ? '\n✓ Output matched' : error ? '' : '\nOutput differs from the expected result.'));
    }
    cleanup.current = remove;
    window.addEventListener('message', receive);
    const serialize = value => JSON.stringify(value).replaceAll('<', '\\u003c');
    sandbox.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net">
      <script>
      const url = URL.createObjectURL(new Blob([${serialize(runner)}], {type:'text/javascript'}));
      const worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onmessage = event => { parent.postMessage({...event.data, token:${serialize(token)}}, '*'); worker.terminate(); };
      worker.onerror = () => parent.postMessage({output:'The browser could not start the code runner.', error:true, token:${serialize(token)}}, '*');
      worker.postMessage(${serialize({code: tests ? code + '\n\n' + tests : code, language})});
      </script>`;
    timeout.current = setTimeout(() => finish('Execution timed out.'), 25000);
  }

  return <section>
    <iframe ref={frame} title="Isolated code runner" sandbox="allow-scripts" hidden />
    <h3>{language} coding exercise</h3>
    <p>{prompt}</p>
    <textarea className="engCode" aria-label={language + ' code editor'} value={code} onChange={e => setCode(e.target.value)} spellCheck={false} />
    <button onClick={run} disabled={running}>{running ? 'Running…' : 'Run code'}</button>{' '}
    <button onClick={() => { setCode(starter); setOutput(''); }} disabled={running}>Reset code</button>
    <p>Expected output</p><pre>{expected}</pre>
    {tests && <details><summary>View test fixtures</summary><pre>{tests}</pre></details>}
    <pre aria-live="polite">{output}</pre>
  </section>;
}
