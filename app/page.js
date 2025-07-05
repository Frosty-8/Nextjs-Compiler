'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

const languageOptions = [
  { id: 63, name: 'JavaScript', monacoLang: 'javascript' },
  { id: 71, name: 'Python', monacoLang: 'python' },
  { id: 62, name: 'Java', monacoLang: 'java' },
  { id: 54, name: 'C++', monacoLang: 'cpp' },
  { id: 82, name: 'SQL', monacoLang: 'sql' },
];

export default function Home() {
  const [code, setCode] = useState('// Type your code here');
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState('');
  const [language, setLanguage] = useState(languageOptions[0]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [time, setTime] = useState('');
  const [memory, setMemory] = useState('');

  const runCode = async () => {
    setLoading(true);
    setOutput('');
    setStatus('Submitting...');
    setTime('');
    setMemory('');

    const apiKey = process.env.NEXT_PUBLIC_JUDGE0_API_KEY;

    try {
      const submissionRes = await fetch(
        'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=true&wait=true',
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'X-RapidAPI-Key': apiKey,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          },
          body: JSON.stringify({
            language_id: language.id,
            source_code: btoa(code),
            stdin: btoa(stdin),
          }),
        }
      );

      const result = await submissionRes.json();

      setStatus(result.status.description || '');
      setTime(result.time ? `${result.time}s` : '');
      setMemory(result.memory ? `${(result.memory / 1024).toFixed(2)} KB` : '');

      // Decode outputs safely
      const decode = (str) => (str ? atob(str) : '');

      const outputText = [
        decode(result.compile_output),
        decode(result.stdout),
        decode(result.stderr),
        result.message || '',
      ]
        .filter(Boolean)
        .join('\n');

      setOutput(outputText || 'No output');
    } catch (err) {
      setOutput('Error: ' + err.message);
      setStatus('Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-900 via-indigo-900 to-blue-900 text-white p-6 font-mono">
      <motion.h1
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-4xl font-extrabold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400 select-none"
      >
        🌈 Multi-language Compiler & Runner
      </motion.h1>

      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <label className="text-lg font-semibold">Language:</label>
          <select
            value={language.id}
            onChange={(e) =>
              setLanguage(languageOptions.find((lang) => lang.id === +e.target.value))
            }
            className="bg-indigo-800 rounded-md px-3 py-2 text-white text-lg font-mono focus:outline-none"
          >
            {languageOptions.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-md overflow-hidden border border-indigo-700 shadow-lg shadow-indigo-900/50"
        >
          <MonacoEditor
            height="320px"
            language={language.monacoLang}
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val)}
            options={{ fontSize: 16 }}
          />
        </motion.div>

        <div className="flex flex-col">
          <label className="mb-1 text-lg font-semibold">Standard Input (stdin):</label>
          <textarea
            rows={4}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            className="resize-none rounded-md p-3 bg-indigo-800 text-white font-mono text-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
            placeholder="Enter any input your code expects here"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={runCode}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 py-3 rounded-md text-white text-xl font-bold shadow-lg hover:brightness-110 transition disabled:opacity-60"
        >
          {loading ? 'Running...' : 'Run Code'}
        </motion.button>

        <div className="flex justify-between mt-2 text-purple-300 font-mono text-lg select-none">
          <span>Status: {status || 'Idle'}</span>
          <span>Time: {time || '-'}</span>
          <span>Memory: {memory || '-'}</span>
        </div>

        <motion.pre
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-indigo-900 rounded-md p-4 min-h-[120px] whitespace-pre-wrap font-mono text-lg"
        >
          {output}
        </motion.pre>
      </div>
    </div>
  );
}
