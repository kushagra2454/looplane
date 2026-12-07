import React from 'react';
import { ArrowLeft, Ban, FileText, Lock, Scale, ShieldAlert } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';

interface PolicyPageProps {
  navigate: (next: AppRoute) => void;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({ navigate }) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <button
        type="button"
        onClick={() => navigate({ page: 'marketplace' })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </button>

      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Safety, Privacy &amp; Campus Rules
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          LoopLane governance, student privacy notice, prohibited items, and dispute guidance.
        </p>
      </div>

      <div className="grid gap-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock className="h-5 w-5 text-indigo-800" />
            Privacy Notice &amp; Retention Policy
          </h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5 leading-relaxed">
            <li>
              LoopLane collects only the minimum student details needed for campus trust
              (name, university, campus, course/year, and verification status).
            </li>
            <li>
              Private phone numbers, personal email addresses, and uploaded student ID cards are
              never shown publicly on listings or profiles.
            </li>
            <li>
              Uploaded verification proofs are restricted to authorised campus moderators and
              deleted when no longer required under the institution&apos;s retention policy.
            </li>
            <li>
              Sensitive personal data (ID images, passwords, private chats) is never sent to
              the Gemini AI assistant.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Ban className="h-5 w-5 text-red-700" />
            Prohibited &amp; Unsafe Goods
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Students may not list stolen property, exam leaks or paid assignment completion,
            prescription medicines, alcohol/tobacco, weapons, hazardous chemicals, or counterfeit
            academic credentials. Moderators can remove listings and suspend offending accounts.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Scale className="h-5 w-5 text-emerald-700" />
            Transaction Dispute &amp; Meetup Guidance
          </h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5 leading-relaxed">
            <li>
              <strong>Pay at meetup:</strong> LoopLane does not process online payments or hold
              escrow funds in this prototype. Always inspect textbooks, electronics, and cycles
              in person before paying.
            </li>
            <li>
              <strong>Approved public areas:</strong> Meet during daylight hours at Central
              Library Steps, Student Union Cafe, Main Gate Security Plaza, or Academic Block
              lobbies.
            </li>
            <li>
              <strong>Disputes:</strong> If an item differs materially from its listing or a
              user behaves abusively, use <strong>Report listing</strong> or{' '}
              <strong>Report / Block</strong> in Chat so campus moderators can review the case.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-amber-950 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-700" />
            Prototype &amp; Demo Mode Terms
          </h2>
          <p className="text-xs text-amber-900 leading-relaxed flex items-start gap-2">
            <FileText className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Seeded accounts, ratings, and sample listings are fictional demonstration data.
              Demo verification badges and Product Value Predictor estimates are for prototype
              illustration only and do not constitute official institution verification or
              guaranteed market valuations.
            </span>
          </p>
        </section>
      </div>
    </div>
  );
};
