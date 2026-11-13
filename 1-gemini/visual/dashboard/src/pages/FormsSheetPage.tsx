import React, { useState } from 'react';
import { PanelRight, X, Plus, Sparkles, Check } from 'lucide-react';

export const FormsSheetPage: React.FC = () => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-text">
          Sheet & Dialog Forms
        </h1>
        <p className="text-xs text-text-muted mt-0.5">
          Slideover sheets and modal dialogs for contextual creation workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Slideover Sheet Trigger */}
        <div className="p-6 rounded-xl bg-surface border border-border space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-text">
            Slideover Sheet Drawer
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            Opens an accessible right-side drawer sheet for deep configuration without losing table context.
          </p>
          <button
            onClick={() => setSheetOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer"
          >
            <PanelRight className="w-4 h-4" />
            <span>Open Edit Sheet</span>
          </button>
        </div>

        {/* Card 2: Modal Dialog Trigger */}
        <div className="p-6 rounded-xl bg-surface border border-border space-y-4 shadow-xs">
          <h3 className="text-sm font-semibold text-text">
            Centered Modal Dialog
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            Pops a focused modal dialog with backdrop blur for quick confirmations and rapid record creation.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-2 hover:bg-border text-text border border-border text-xs font-medium transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Open Modal Dialog</span>
          </button>
        </div>
      </div>

      {/* Slideover Sheet Overlay */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-surface border-l border-border h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-500" />
                  <h3 className="font-bold text-base text-text">
                    Configure Endpoint
                  </h3>
                </div>
                <button
                  onClick={() => setSheetOpen(false)}
                  className="p-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-medium text-text-muted">Route Path</label>
                  <input
                    type="text"
                    defaultValue="/api/v1/agents/stream"
                    className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-text-muted">Model Provider</label>
                  <select className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text focus:outline-none focus:border-blue-500">
                    <option>Claude 3.5 Sonnet</option>
                    <option>Claude 3.5 Opus</option>
                    <option>GPT-4o</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-text-muted">Concurrency Limit</label>
                  <input
                    type="number"
                    defaultValue={16}
                    className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end gap-3">
              <button
                onClick={() => setSheetOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-2 hover:bg-border text-xs font-medium text-text-muted transition cursor-pointer border border-border"
              >
                Cancel
              </button>
              <button
                onClick={() => setSheetOpen(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-surface border border-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text">
                Confirm Action
              </h3>
              <button
                onClick={() => setDialogOpen(false)}
                className="p-1 text-text-muted hover:text-text cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Are you sure you want to deploy the updated agentic orchestrator loop to staging?
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDialogOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-surface-2 border border-border text-xs text-text-muted hover:text-text cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => setDialogOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Deploy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
