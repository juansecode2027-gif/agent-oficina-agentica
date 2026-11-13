import React, { useState } from 'react';
import { PanelRight, X, Plus, Sparkles, Check } from 'lucide-react';

export const FormsSheetPage: React.FC = () => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-neutral-100">
          Sheet & Dialog Forms
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Slideover sheets and modal dialogs for contextual creation workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Slideover Sheet Trigger */}
        <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 space-y-4">
          <h3 className="text-sm font-semibold text-neutral-100">
            Slideover Sheet Drawer
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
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
        <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 space-y-4">
          <h3 className="text-sm font-semibold text-neutral-100">
            Centered Modal Dialog
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Pops a focused modal dialog with backdrop blur for quick confirmations and rapid record creation.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-xs font-medium transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Open Modal Dialog</span>
          </button>
        </div>
      </div>

      {/* Slideover Sheet Overlay */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-neutral-900 border-l border-neutral-800 h-full p-6 flex flex-col justify-between animate-in slide-in-from-right duration-200 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                <h3 className="text-sm font-bold text-neutral-100">
                  Edit Profile & Privileges
                </h3>
                <button
                  onClick={() => setSheetOpen(false)}
                  className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 space-y-4 text-xs">
                <div>
                  <label className="text-neutral-400">Display Name</label>
                  <input
                    type="text"
                    defaultValue="Juanse Correa"
                    className="w-full mt-1.5 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400">Notification Channel</label>
                  <input
                    type="email"
                    defaultValue="juansebascorrea2011@gmail.com"
                    className="w-full mt-1.5 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-400">Access Scope</label>
                  <select className="w-full mt-1.5 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-100 focus:outline-none focus:border-blue-500">
                    <option>Full Global Access (Root)</option>
                    <option>Read & Write</option>
                    <option>Audit Only</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
              <button
                onClick={() => setSheetOpen(false)}
                className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-medium hover:bg-neutral-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => setSheetOpen(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl bg-neutral-900 border border-neutral-800 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-neutral-100">
                Confirm Deployment
              </h3>
              <button
                onClick={() => setDialogOpen(false)}
                className="p-1 rounded text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-xs text-neutral-400 leading-relaxed">
              Are you sure you want to deploy the current agentic pipeline to the production cluster?
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setDialogOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-medium hover:bg-neutral-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => setDialogOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

