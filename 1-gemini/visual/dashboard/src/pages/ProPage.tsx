import React from 'react';
import { Check, Crown, Zap, Shield, Sparkles } from 'lucide-react';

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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950 text-blue-400 border border-blue-800/60 text-xs font-semibold">
          <Crown className="w-3.5 h-3.5" />
          <span>Pro Subscription</span>
        </div>
        <h1 className="text-2xl font-bold text-neutral-100">
          Scale your Agentic Operations
        </h1>
        <p className="text-xs text-neutral-400 max-w-lg mx-auto">
          Choose the plan that fits your engineering volume, throughput, and agent swarm capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`p-6 rounded-2xl flex flex-col justify-between transition-all relative ${
              p.highlight
                ? 'bg-neutral-900 border-2 border-blue-600 shadow-xl shadow-blue-500/10'
                : 'bg-neutral-900/40 border border-neutral-800'
            }`}
          >
            {p.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                Most Popular
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-neutral-100">{p.name}</h3>
              <p className="text-xs text-neutral-400 mt-1">{p.desc}</p>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">{p.price}</span>
                <span className="text-xs text-neutral-500">/{p.period}</span>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-neutral-800/80 pt-6">
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-neutral-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              className={`w-full mt-8 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                p.highlight
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
              }`}
            >
              {p.btn}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

