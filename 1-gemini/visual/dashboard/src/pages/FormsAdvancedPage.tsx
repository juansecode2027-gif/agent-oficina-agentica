import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';

export const FormsAdvancedPage: React.FC = () => {
  const [headers, setHeaders] = useState([
    { key: 'Authorization', value: 'Bearer eyJhbGciOi...' },
    { key: 'X-Agent-Floor', value: 'floor-4-ai-engineering' },
  ]);

  const addRow = () => {
    setHeaders([...headers, { key: '', value: '' }]);
  };

  const removeRow = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-neutral-100">
          Advanced Dynamic Forms
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Dynamic key-value array rows and dependent inputs.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-neutral-100">
              Custom HTTP Headers & Environment Tokens
            </h3>
            <p className="text-xs text-neutral-500">
              Injected into external MCP server payloads during workflow execution.
            </p>
          </div>
          <button
            onClick={addRow}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>

        <div className="space-y-3">
          {headers.map((h, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Header Name"
                defaultValue={h.key}
                className="w-1/3 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Value"
                defaultValue={h.value}
                className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => removeRow(i)}
                className="p-2 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Schema validation passed</span>
          </div>
          <button className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer">
            Deploy Headers
          </button>
        </div>
      </div>
    </div>
  );
};

