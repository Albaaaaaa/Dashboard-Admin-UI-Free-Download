import { Check, Crown } from 'lucide-react';
import type { WorkspaceSettings } from '../../types/dashboard';
import { Modal } from '../ui/Modal';

interface UpgradeProModalProps {
  open: boolean;
  currentTier: WorkspaceSettings['planTier'];
  onClose: () => void;
  onSelectTier: (tier: WorkspaceSettings['planTier']) => void;
}

const PLANS: {
  tier: WorkspaceSettings['planTier'];
  audience: string;
  price: string;
  cadence: string;
  limits: string[];
  highlighted?: boolean;
}[] = [
  {
    tier: 'Starter',
    audience: 'For small project squads',
    price: '$0',
    cadence: 'per user / month',
    limits: [
      'Up to 15 active projects',
      '10 workspace members',
      'Standard Kanban & Calendar',
      '5 GB document storage',
    ],
  },
  {
    tier: 'Pro',
    audience: 'For scaling product teams',
    price: '$19',
    cadence: 'per user / month, billed annually',
    highlighted: true,
    limits: [
      'Unlimited active projects & Kanban boards',
      'Unlimited team members & guest clients',
      'Automated time tracking & CSV/JSON exports',
      '250 GB document storage + audit history',
    ],
  },
  {
    tier: 'Enterprise',
    audience: 'For multi-department organizations',
    price: '$42',
    cadence: 'per user / month, annual contract',
    limits: [
      'SSO / SAML & custom role permissions',
      'Dedicated SLA & onboarding specialist',
      'Cross-portfolio executive analytics',
      'Unlimited storage & compliance exports',
    ],
  },
];

export function UpgradeProModal({
  open,
  currentTier,
  onClose,
  onSelectTier,
}: UpgradeProModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="DashboardAlba Workspace Plans"
      subtitle="Compare concrete workspace limits and switch your active plan tier."
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = currentTier === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`rounded-2xl p-5 border flex flex-col justify-between ${
                plan.highlighted
                  ? 'border-[#0F766E] bg-[#F3FAF8]'
                  : 'border-[#E6E6E2] bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#14191A] flex items-center gap-1.5">
                    {plan.highlighted && <Crown className="w-4 h-4 text-[#0F766E]" />}
                    <span>{plan.tier}</span>
                  </h3>
                  {isCurrent && (
                    <span className="text-[11px] font-semibold text-[#0F766E]">Current</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">{plan.audience}</p>

                <div className="mt-4 pb-4 border-b border-slate-200/70">
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
                    {plan.price}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{plan.cadence}</div>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {plan.limits.map((limit) => (
                    <li key={limit} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{limit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => {
                  onSelectTier(plan.tier);
                  onClose();
                }}
                className={`mt-5 w-full py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-slate-100 text-slate-400 cursor-default'
                    : plan.highlighted
                      ? 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
                      : 'bg-[#14191A] text-white hover:bg-[#262E30]'
                }`}
              >
                {isCurrent ? 'Active Plan' : `Switch to ${plan.tier}`}
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
