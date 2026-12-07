import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';
import type { AppRoute } from '../components/Navbar';
import type { VerificationRequest, VerificationStatus } from '../types';

interface VerificationPageProps {
  navigate: (next: AppRoute) => void;
}

const STATUS_COPY: Record<VerificationStatus, string> = {
  'Not submitted': 'Submit your campus proof to request verification.',
  'Under review': "Your details have been submitted. We'll update your status after review.",
  Verified: 'Your campus profile is verified. You can now use all marketplace features.',
  'Needs resubmission':
    'We could not confirm your details. Please upload a clearer or valid campus document.',
};

const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export const VerificationPage: React.FC<VerificationPageProps> = ({ navigate }) => {
  const {
    currentUser,
    verificationRequests,
    verifyCurrentEmailDemo,
    submitVerificationProof,
    triggerDemoQuickVerify,
    signInAsDemoRole,
    notify,
  } = useLoopLane();

  const [proofType, setProofType] = useState<VerificationRequest['proofType']>('Student ID Card');
  const [selectedFileName, setSelectedFileName] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      notify('Please upload a JPG, PNG, WebP, or PDF campus document.', 'error');
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      notify('File must be under 5 MB.', 'error');
      return;
    }
    setSelectedFileName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const fileLabel =
      selectedFileName ||
      (proofType === 'College Email' ? currentUser.email : 'demo-campus-proof.png');
    submitVerificationProof(proofType, fileLabel);
    setSelectedFileName('');
  };

  const activeStatus: VerificationStatus = currentUser?.verificationStatus ?? 'Not submitted';
  const latestRequest = currentUser
    ? verificationRequests.find((r) => r.userId === currentUser.uid)
    : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Campus Student Verification
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Transparent verification keeps LoopLane limited to real students on campus.
        </p>
      </div>

      {/* Status Tracker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Current verification status
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  activeStatus === 'Verified'
                    ? 'bg-emerald-100 text-emerald-900'
                    : activeStatus === 'Under review'
                      ? 'bg-amber-100 text-amber-900'
                      : activeStatus === 'Needs resubmission'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-slate-100 text-slate-800'
                }`}
              >
                {activeStatus === 'Verified' ? (
                  <BadgeCheck className="h-4 w-4 text-emerald-600" />
                ) : activeStatus === 'Under review' ? (
                  <Clock className="h-4 w-4 text-amber-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {activeStatus}
              </span>
              {currentUser?.isDemoAccount && activeStatus === 'Verified' && (
                <span className="text-xs font-medium text-slate-500">
                  (Demo account — simulated verification)
                </span>
              )}
            </div>
          </div>
          {currentUser && (
            <div className="text-xs text-slate-600">
              Email status:{' '}
              {currentUser.emailVerified ? (
                <span className="font-semibold text-emerald-700">Verified (Demo)</span>
              ) : (
                <button
                  type="button"
                  onClick={verifyCurrentEmailDemo}
                  className="font-semibold text-indigo-900 underline"
                >
                  Verify email now (Demo)
                </button>
              )}
            </div>
          )}
        </div>

        <p className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-800">
          {STATUS_COPY[activeStatus]}
        </p>

        {latestRequest?.reviewNote && (
          <p className="text-xs text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2">
            <strong>Moderator note:</strong> {latestRequest.reviewNote}
          </p>
        )}

        {/* 4-state reference */}
        <div className="grid gap-2 sm:grid-cols-4 pt-1">
          {(['Not submitted', 'Under review', 'Verified', 'Needs resubmission'] as VerificationStatus[]).map(
            (st) => (
              <div
                key={st}
                className={`rounded-xl border p-2.5 text-xs ${
                  activeStatus === st
                    ? 'border-indigo-950 bg-indigo-50 font-semibold text-indigo-950'
                    : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                {st}
              </div>
            )
          )}
        </div>
      </section>

      {/* Acceptable Proof & Submission Form */}
      <div className="grid gap-6 md:grid-cols-12">
        <section className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Submit campus proof
          </h2>

          {!currentUser ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-3">
              <p>Sign in with a student or demo account to submit verification proof.</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => signInAsDemoRole('buyer')}
                  className="rounded-xl bg-indigo-950 px-4 py-2 text-xs font-bold text-lime-300"
                >
                  Continue as Demo Buyer
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'auth', mode: 'signup' })}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800"
                >
                  Create student account
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Choose one verification option
                </label>
                <div className="space-y-2">
                  {(
                    [
                      {
                        id: 'Student ID Card',
                        desc: 'Student ID card image with student name and institution visible.',
                      },
                      {
                        id: 'College Email',
                        desc: 'College-issued email verification from an approved student domain.',
                      },
                      {
                        id: 'Enrolment Proof',
                        desc: 'Admin-reviewed enrolment letter/fee receipt if no student email exists.',
                      },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition ${
                        proofType === opt.id
                          ? 'border-indigo-950 bg-indigo-50/50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="proofType"
                        checked={proofType === opt.id}
                        onChange={() => setProofType(opt.id)}
                        className="mt-0.5"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-slate-900">{opt.id}</p>
                        <p className="text-slate-600">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {proofType !== 'College Email' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Upload document (JPG, PNG, WebP, or PDF • max 5 MB)
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-xs font-semibold text-slate-700 hover:border-indigo-400">
                    <Upload className="h-4 w-4 text-indigo-700" />
                    <span>
                      {selectedFileName
                        ? `Selected: ${selectedFileName}`
                        : 'Select ID / enrolment file (or submit demo placeholder)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-900"
              >
                <FileCheck className="h-4 w-4 text-lime-400" />
                Submit for moderator review
              </button>
            </form>
          )}

          {/* Demo-only quick approval */}
          {currentUser && activeStatus !== 'Verified' && (
            <div className="rounded-xl border border-lime-300 bg-lime-50 p-3.5 space-y-2">
              <p className="text-xs font-bold text-slate-900">
                Demo-only quick verification (Presentation shortcut)
              </p>
              <p className="text-[11px] text-slate-700">
                For the live classroom presentation, simulate instant approval without waiting
                for a moderator. Never describe demo approval as real verification.
              </p>
              <button
                type="button"
                onClick={triggerDemoQuickVerify}
                className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-lime-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                Activate Demo Verification
              </button>
            </div>
          )}
        </section>

        {/* Rules & Privacy Notice */}
        <aside className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-indigo-900" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Verification rules &amp; privacy
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed list-disc pl-4">
            <li>
              Email verification proves access to an email address; it does not automatically
              prove current student enrolment.
            </li>
            <li>
              Accounts are never auto-approved just for typing a college name or uploading any
              image — a real launch requires an authorised campus moderator or trusted SSO.
            </li>
            <li>
              Student ID numbers and uploaded ID-card images are never displayed publicly on
              your profile or listings.
            </li>
            <li>
              Only authorised moderators can view verification proof, and documents are deleted
              under retention policy when no longer needed.
            </li>
          </ul>

          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-xs text-indigo-950 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-indigo-700" />
            <span>
              Want to see how moderators review requests? Switch to{' '}
              <strong>Continue as Demo Admin</strong> in the top bar.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
