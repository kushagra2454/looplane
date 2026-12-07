import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
  UserX,
  XCircle,
} from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';
import type { AppRoute } from '../components/Navbar';

interface AdminPageProps {
  navigate: (next: AppRoute) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ navigate }) => {
  const {
    currentUser,
    verificationRequests,
    reports,
    categories,
    meetupPoints,
    reviewVerificationRequest,
    resolveReport,
    addCategory,
    addMeetupPoint,
    signInAsDemoRole,
  } = useLoopLane();

  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [newCategory, setNewCategory] = useState('');
  const [newMeetup, setNewMeetup] = useState('');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Moderator Access Required
          </h1>
          <p className="text-sm text-slate-600">
            Only authorised campus moderators can view verification proof and resolve reports.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => signInAsDemoRole('admin')}
              className="rounded-xl bg-indigo-950 px-5 py-2.5 text-xs font-bold text-lime-300"
            >
              Continue as Demo Admin
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
            >
              Back to Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">Demo Moderation Console (Simulated)</p>
          <p className="mt-0.5">
            This dashboard demonstrates how an authorised campus moderator reviews verification
            proofs and reported listings. Demo approvals do not constitute real student
            verification.
          </p>
        </div>
      </div>

      {/* Verification Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h1 className="font-display text-xl font-extrabold text-slate-900">
          Student Verification Queue ({verificationRequests.length})
        </h1>

        {verificationRequests.length === 0 ? (
          <p className="text-sm text-slate-500">No verification requests submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {verificationRequests.map((req) => (
              <div
                key={req.requestId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{req.userName}</span>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-900">
                      {req.proofType}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        req.status === 'Verified'
                          ? 'bg-emerald-100 text-emerald-900'
                          : req.status === 'Needs resubmission'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {req.university} • {req.campus} • File: {req.proofFileName ?? 'Demo proof'}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <input
                    type="text"
                    value={reviewNotes[req.requestId] ?? ''}
                    onChange={(e) =>
                      setReviewNotes((prev) => ({ ...prev, [req.requestId]: e.target.value }))
                    }
                    placeholder="Optional review note / reason..."
                    className="w-full sm:w-64 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        reviewVerificationRequest(
                          req.requestId,
                          'Verified',
                          reviewNotes[req.requestId] ?? 'Approved by Demo Admin.'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewVerificationRequest(
                          req.requestId,
                          'Needs resubmission',
                          reviewNotes[req.requestId] ?? 'Please upload a clearer student ID.'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reported Listings & Users */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="font-display text-xl font-extrabold text-slate-900">
          Reported Listings &amp; Users ({reports.length})
        </h2>

        {reports.length === 0 ? (
          <p className="text-sm text-slate-500">No reports in the moderation queue.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.reportId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{rep.targetLabel}</span>
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {rep.targetType}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        rep.status === 'Open'
                          ? 'bg-red-100 text-red-900'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-red-800">Reason: {rep.reason}</p>
                  <p className="text-xs text-slate-600">{rep.details}</p>
                </div>

                {rep.status === 'Open' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.reportId, 'dismiss', 'Dismissed by moderator')}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Dismiss
                    </button>
                    {rep.targetType === 'listing' && (
                      <button
                        type="button"
                        onClick={() =>
                          resolveReport(rep.reportId, 'remove_listing', 'Listing removed')
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove listing
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        resolveReport(rep.reportId, 'suspend_user', 'Demo user suspended')
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <UserX className="h-3.5 w-3.5" /> Suspend demo user
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Categories & Meetup Points */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Tag className="h-4 w-4 text-indigo-700" />
            Marketplace Categories
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat}
                className="rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-900"
              >
                {cat}
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addCategory(newCategory);
              setNewCategory('');
            }}
            className="flex gap-2 pt-2"
          >
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Add category..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-950 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-700" />
            Approved Safe Meetup Spots
          </h2>
          <div className="flex flex-wrap gap-2">
            {meetupPoints.map((spot) => (
              <span
                key={spot}
                className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-900"
              >
                {spot}
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addMeetupPoint(newMeetup);
              setNewMeetup('');
            }}
            className="flex gap-2 pt-2"
          >
            <input
              type="text"
              value={newMeetup}
              onChange={(e) => setNewMeetup(e.target.value)}
              placeholder="Add approved campus spot..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-950 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
