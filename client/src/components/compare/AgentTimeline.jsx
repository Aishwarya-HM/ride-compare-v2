import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const TOOL_LABELS = {
  parse_request:'Parse request', resolve_places:'Resolve locations',
  get_route:'Calculate route', estimate_fares:'Estimate fares',
  rank_options:'Rank options', explain_recommendation:'Build recommendation',
};

export default function AgentTimeline({ steps }) {
  if (!steps.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Agent Activity</p>
      <div className="space-y-0 overflow-y-auto max-h-64" aria-live="polite" aria-label="Agent activity timeline">
        {steps.map((s, i) => (
          <div key={i} className="timeline-step">
            <div className="flex-shrink-0 w-6 h-6 mt-0.5">
              {s.status==='running'  && <Loader2 size={20} className="text-accent-500 animate-spin"/>}
              {s.status==='done'     && <CheckCircle2 size={20} className="text-emerald-500"/>}
              {s.status==='error'    && <XCircle size={20} className="text-red-500"/>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{TOOL_LABELS[s.tool]||s.tool}</p>
              {s.summary && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{s.summary}</p>}
              {s.durationMs && <p className="text-xs text-gray-400 mt-0.5">{s.durationMs}ms</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
