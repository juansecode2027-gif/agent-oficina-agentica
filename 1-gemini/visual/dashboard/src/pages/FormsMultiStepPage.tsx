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
        <h1 className="text-xl font-bold text-text">Multi-Step Form Wizard</h1>
        <p className="text-xs text-text-muted mt-0.5">
          Step-by-step onboarding wizard with validation and state preservation.
        </p>
      </div>

      {/* Stepper bar */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border shadow-xs">
        {steps.map((s, idx) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition shadow-xs',
                step === s.num
                  ? 'bg-blue-600 text-white'
                  : step > s.num
                    ? 'bg-emerald-600 text-white'
                    : 'bg-surface-2 text-text-faint border border-border'
              )}
            >
              {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
            </div>
            <span
              className={cn(
                'text-xs hidden sm:inline font-medium',
                step === s.num ? 'text-text font-semibold' : 'text-text-muted'
              )}
            >
              {s.title}
            </span>
            {idx < steps.length - 1 && (
              <div className="w-8 sm:w-12 h-0.5 bg-border mx-2 hidden sm:block"></div>
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="p-6 rounded-xl bg-surface border border-border shadow-xs">
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-text">
              Step 1: Account Setup
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-text-muted font-medium block mb-1">Organization Name</label>
                <input
                  type="text"
                  defaultValue="DevMinus Technologies"
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-text-muted font-medium block mb-1">Billing Email</label>
                <input
                  type="email"
                  defaultValue="billing@ejemplo.com"
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-text">
              Step 2: Team & Department
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-text-muted font-medium block mb-1">Primary Unit</label>
                <input
                  type="text"
                  defaultValue="AI Engineering y LLMOps (Floor 4)"
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-text-muted font-medium block mb-1">Initial Member Slots</label>
                <input
                  type="number"
                  defaultValue={12}
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-text">
              Step 3: API Security
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-text-muted font-medium block mb-1">Anthropic Secret Key</label>
                <input
                  type="password"
                  defaultValue="sk-ant-api03-live-sample-vault-protected"
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-text-muted font-medium block mb-1">Webhook URL</label>
                <input
                  type="text"
                  defaultValue="https://api.devminus.internal/events/webhook"
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/60 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-text">
              Setup Ready for Verification
            </h3>
            <p className="text-xs text-text-muted max-w-md mx-auto">
              All credentials and department parameters have been configured according to contract guidelines.
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex justify-between pt-6 mt-6 border-t border-border">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-2 hover:bg-border text-text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium transition cursor-pointer border border-border"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <button
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition cursor-pointer"
          >
            <span>{step === 4 ? 'Finish Onboarding' : 'Next Step'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
