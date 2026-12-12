import { useState } from 'react';
import { Send, Mic } from 'lucide-react';

export default function AgentChat({ onQuery, loading }) {
  const [text, setText] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onQuery(text.trim());
    setText('');
  }

  function handleVoice() {
    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) return alert('Voice not supported in this browser.');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.lang = 'en-IN'; r.interimResults = false;
    r.onresult = e => setText(e.results[0][0].transcript);
    r.start();
  }

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Ask the Agent</p>
      <form onSubmit={submit} className="flex gap-2">
        <input className="input-field flex-1" value={text} onChange={e=>setText(e.target.value)}
          placeholder='e.g. "Cheapest auto to the airport at 6 PM"'
          disabled={loading} />
        <button type="button" onClick={handleVoice} className="btn-secondary px-3 min-w-[44px]" aria-label="Voice input"><Mic size={16}/></button>
        <button type="submit" disabled={loading||!text.trim()} className="btn-primary px-4 min-w-[44px]" aria-label="Send"><Send size={16}/></button>
      </form>
    </div>
  );
}
