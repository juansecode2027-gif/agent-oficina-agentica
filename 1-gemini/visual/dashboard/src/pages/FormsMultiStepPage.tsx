import React, { useState } from 'react';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';

export const FormsMultiStepPage: React.FC = () => {
  const [step, setStep] = useState(1);

  const steps = [
    { num: 1, title: 'Account Setup' },
    { num: 2, title: 'Team & Department' },
    { num: 3, title: 'API Security' },
    { num: 4, title: 'Confirmation' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-neutral-100">Multi-Step Form Wizard</h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Step-by-step onboarding wizard with validation and state preservation.
        </p>
      </div>

      {/* Stepper bar */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-900/50 border border-neutral-800">
        {steps.map((s, idx) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition',
                step === s.num
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : step > s.num
                  ? 'bg-emerald-600 text-white'
                  : 'bg-neutral-800 text-neutral-500'
              )}
            >
              {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
            </div>
            <span
              className={cn(
                'text-xs hidden sm:inline font-medium',
                step === s.num ? 'text-white' : 'text-neutral-500'
              )}
            >
              {s.title}
            </span>
            {idx < steps.length - 1 && (
              <div className="w-8 sm:w-12 h-0.5 bg-neutral-800 mx-2 hidden sm:block"></div>
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="p-6 rounded-xl bg-neutral-900/50 border border-neutral-800">
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-100">
              Step 1: Account Setup
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400">Account Handle</label>
                <input
                  type="text"
                  defaultValue="@juanse"
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-400">Organization Name</label>
                <input
                  type="text"
                  defaultValue="DevMinus Dubai"
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-100">
              Step 2: Team & Department
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400">Primary Discipline</label>
                <select className="w-full mt-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500">
                  <option>AI Engineering (Concept 4)</option>
                  <option>Autonomous Infrastructure</option>
                  <option>Executive Dashboard</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-neutral-400">Default Workspace</label>
                <input
                  type="text"
                  defaultValue="Production Lab"
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-100">
              Step 3: API Security & Keys
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400">API Gateway Key</label>
                <input
                  type="password"
                  defaultValue="sk-devminus-super-secret-key-1234"
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-400">
                🔒 Keys are encrypted at rest with AES-256 GCM.
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center py-6">
            <div className="w-12 h-12 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-neutral-100">
              Setup Complete!
            </h3>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Your organization environment is configured and ready for production deployment.
            </p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-neutral-800/80 mt-6">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-neutral-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <button
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer"
          >
            <span>{step === 4 ? 'Finish' : 'Next Step'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

