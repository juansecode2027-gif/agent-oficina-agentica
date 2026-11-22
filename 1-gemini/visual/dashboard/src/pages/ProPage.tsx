import React from 'react';
import { Check, Crown } from 'lucide-react';
import { cn } from '../lib/utils';

export const ProPage: React.FC = () => {
  const plans = [
    {
      name: 'Starter',
      price: '$0',
      period: 'forever',
      desc: 'For individual developers exploring agentic tools.',
      features: ['Up to 3 workspaces', '500 LLM calls/month', 'Community Discord', 'Basic telemetry'],
      highlight: false,
      btn: 'Current Plan',
    },
    {
      name: 'Pro',
      price: '$49',
      period: 'per month',
      desc: 'For fast-growing AI engineering labs and agent offices.',
      features: [
        'Unlimited workspaces',
        'Priority model inference',
        'Dotted Area Chart telemetry',
        'Custom 3D Digital Twin sync',
        'Dedicated SLA support',
      ],
      highlight: true,
      btn: 'Upgrade to Pro',
    },
    {
      name: 'Enterprise',
      price: '$299',
      period: 'per month',
      desc: 'For production enterprise operations with compliance needs.',
      features: [
        'Everything in Pro',
        'Air-gapped on-premise runner',
        'Custom SSO / SAML',
        '99.99% uptime guarantee',
        'Audit log streaming',
      ],
      highlight: false,
      btn: 'Contact Sales',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800/60 text-xs font-semibold">
          <Crown className="w-3.5 h-3.5" />
          <span>Pro Subscription</span>
        </div>
        <h1 className="text-2xl font-bold text-text">
          Scale your Agentic Operations
        </h1>
        <p className="text-xs text-text-muted max-w-lg mx-auto">
          Choose the plan that fits your engineering volume, throughput, and agent swarm capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((p) => (
          <div
            key={p.name}
            className={cn(
              'p-6 rounded-2xl flex flex-col justify-between transition-all relative shadow-xs',
              p.highlight
                ? 'bg-surface border-2 border-blue-600 shadow-xl shadow-blue-500/10'
                : 'bg-surface border border-border'
            )}
          >
            {p.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                Most Popular
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-text">{p.name}</h3>
              <p className="text-xs text-text-muted mt-1">{p.desc}</p>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-text">{p.price}</span>
                <span className="text-xs text-text-muted">/{p.period}</span>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-border pt-6">
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              className={cn(
                'w-full mt-8 py-2 rounded-xl text-xs font-semibold transition cursor-pointer',
                p.highlight
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-xs'
                  : 'bg-surface-2 hover:bg-border text-text border border-border'
              )}
            >
              {p.btn}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
