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
        <h1 className="text-xl font-bold text-text">
          Advanced Dynamic Forms
        </h1>
        <p className="text-xs text-text-muted mt-0.5">
          Dynamic key-value array rows and dependent inputs.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-surface border border-border space-y-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-text">
              Custom HTTP Headers & Environment Tokens
            </h3>
            <p className="text-xs text-text-muted">
              Injected into external MCP server payloads during workflow execution.
            </p>
          </div>
          <button
            onClick={addRow}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-border text-text text-xs font-medium transition cursor-pointer border border-border"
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
                className="w-1/3 px-3 py-2 rounded-lg bg-surface-2 border border-border text-xs text-text font-mono focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Value"
                defaultValue={h.value}
                className="flex-1 px-3 py-2 rounded-lg bg-surface-2 border border-border text-xs text-text font-mono focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => removeRow(i)}
                className="p-2 rounded-lg text-text-muted hover:text-rose-500 hover:bg-surface-2 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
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
