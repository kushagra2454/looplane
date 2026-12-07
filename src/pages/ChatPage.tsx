import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Flag,
  MessageSquare,
  Send,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';
import { formatINR } from '../lib/priceEstimator';
import type { AppRoute } from '../components/Navbar';

interface ChatPageProps {
  initialConversationId?: string;
  navigate: (next: AppRoute) => void;
}

const QUICK_PROMPTS = [
  'Is this still available?',
  'Can you share more photos?',
  'Can we meet at the library?',
  'Can you reduce the price?',
];

export const ChatPage: React.FC<ChatPageProps> = ({
  initialConversationId,
  navigate,
}) => {
  const {
    currentUser,
    listings,
    conversations,
    messages,
    getUserById,
    sendMessage,
    updateListingStatus,
    confirmHandover,
    submitReview,
    submitReport,
    toggleBlockUser,
    signInAsDemoRole,
  } = useLoopLane();

  const myConversations = useMemo(() => {
    if (!currentUser) return [];
    return conversations
      .filter((c) => c.buyerId === currentUser.uid || c.sellerId === currentUser.uid)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [conversations, currentUser]);

  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialConversationId ?? myConversations[0]?.conversationId
  );
  const [draft, setDraft] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <MessageSquare className="mx-auto h-10 w-10 text-indigo-900" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
            Sign in to use LoopLane Chat
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only conversation participants can read or send messages. Choose a demo account
            to try buyer–seller chat.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => signInAsDemoRole('buyer')}
              className="rounded-xl bg-indigo-950 px-4 py-2.5 text-xs font-bold text-lime-300"
            >
              Continue as Demo Buyer
            </button>
            <button
              type="button"
              onClick={() => signInAsDemoRole('seller', 'demo-seller-neha')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800"
            >
              Continue as Neha Jain (Demo Seller)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeConv =
    myConversations.find((c) => c.conversationId === selectedId) ?? myConversations[0];
  const activeListing = activeConv
    ? listings.find((l) => l.listingId === activeConv.listingId)
    : undefined;
  const otherUserId = activeConv
    ? activeConv.buyerId === currentUser.uid
      ? activeConv.sellerId
      : activeConv.buyerId
    : undefined;
  const otherUser = otherUserId ? getUserById(otherUserId) : undefined;
  const isSeller = activeConv ? activeConv.sellerId === currentUser.uid : false;
  const isBlocked = otherUserId ? currentUser.blockedUserIds.includes(otherUserId) : false;

  const convMessages = activeConv
    ? messages.filter((m) => m.conversationId === activeConv.conversationId)
    : [];

  const handleSend = (textToSend: string) => {
    if (!activeConv || !textToSend.trim()) return;
    const res = sendMessage(activeConv.conversationId, textToSend);
    if (res.ok) {
      setDraft('');
    }
  };

  const handleReportConversation = () => {
    if (!otherUser || !activeConv) return;
    submitReport(
      'user',
      otherUser.uid,
      `${otherUser.fullName} (Chat on ${activeListing?.title ?? 'listing'})`,
      'Suspicious chat behaviour',
      'Flagged from LoopLane Chat.'
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListing || !otherUser) return;
    submitReview(activeListing.listingId, otherUser.uid, rating, reviewComment);
    setReviewSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Inbox &amp; Campus Chat
          </h1>
          <p className="text-xs text-slate-600">
            Signed in as <strong>{currentUser.fullName}</strong> ({currentUser.role}) • Switch
            to a Demo Seller in the top bar to reply from the seller side.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 min-h-[560px]">
        {/* Left Conversation List */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Your conversations ({myConversations.length})
          </div>
          {myConversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No conversations yet. Open any listing and click <strong>Chat with seller</strong>.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto">
              {myConversations.map((conv) => {
                const item = listings.find((l) => l.listingId === conv.listingId);
                const partnerId =
                  conv.buyerId === currentUser.uid ? conv.sellerId : conv.buyerId;
                const partner = getUserById(partnerId);
                const isActive = activeConv?.conversationId === conv.conversationId;
                return (
                  <button
                    key={conv.conversationId}
                    type="button"
                    onClick={() => {
                      setSelectedId(conv.conversationId);
                      setReviewSubmitted(false);
                    }}
                    className={`w-full p-3.5 text-left transition ${
                      isActive ? 'bg-indigo-50 border-l-4 border-indigo-950' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">
                        {partner?.fullName ?? 'Campus Student'}
                      </span>
                      <span className="text-[11px] font-bold text-indigo-900 shrink-0">
                        {item ? formatINR(item.price) : ''}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-indigo-800 truncate mt-0.5">
                      {item?.title ?? 'Listing'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-1">{conv.lastMessage}</p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Active Chat */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white flex flex-col overflow-hidden">
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                Select a conversation or start one from the Marketplace
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'marketplace' })}
                className="mt-4 rounded-xl bg-indigo-950 px-4 py-2 text-xs font-bold text-white"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <>
              {/* Listing Preview Header */}
              <div className="border-b border-slate-200 bg-slate-50 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {activeListing && (
                    <img
                      src={activeListing.imageUrls[0]}
                      alt={activeListing.title}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          activeListing &&
                          navigate({ page: 'listing', listingId: activeListing.listingId })
                        }
                        className="font-display text-sm font-bold text-indigo-950 hover:underline truncate"
                      >
                        {activeListing?.title ?? 'Item'}
                      </button>
                      {activeListing && (
                        <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[10px] font-bold text-lime-900">
                          {activeListing.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      Chatting with <strong>{otherUser?.fullName}</strong> •{' '}
                      {activeListing ? formatINR(activeListing.price) : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSeller && activeListing && (
                    <select
                      aria-label="Update listing availability"
                      value={activeListing.status}
                      onChange={(e) =>
                        updateListingStatus(
                          activeListing.listingId,
                          e.target.value as 'Available' | 'Reserved' | 'Sold'
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Sold">Sold</option>
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={handleReportConversation}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Flag className="h-3.5 w-3.5" /> Report
                  </button>
                  {otherUserId && (
                    <button
                      type="button"
                      onClick={() => toggleBlockUser(otherUserId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Ban className="h-3.5 w-3.5" /> {isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  )}
                </div>
              </div>

              {/* Safe Meetup Banner */}
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-[11px] text-amber-950 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Meet in well-lit public campus spots (e.g., Central Library). Inspect before
                  paying — <strong>Pay the seller at meetup</strong>. Keep personal phone numbers private.
                </span>
              </div>

              {/* Message Stream */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[360px] bg-[#fafaf8]">
                {convMessages.map((msg) => {
                  const mine = msg.senderId === currentUser.uid;
                  const sender = getUserById(msg.senderId);
                  return (
                    <div
                      key={msg.messageId}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[11px] font-semibold text-slate-600">
                          {mine ? 'You' : sender?.fullName ?? 'Student'}
                        </span>
                        {msg.isDemoReply && (
                          <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-900">
                            Demo seller reply
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">
                          {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          mine
                            ? 'bg-indigo-950 text-white'
                            : 'bg-white border border-slate-200 text-slate-900 shadow-2xs'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mock Handover & Rating Box */}
              <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-700">
                  <span className="font-semibold">Mock order status:</span>{' '}
                  {activeListing?.status === 'Sold'
                    ? 'Handover completed (Pay at meetup)'
                    : activeConv.buyerConfirmedHandover
                      ? 'Buyer confirmed handover'
                      : 'Awaiting meetup & inspection'}
                </div>
                {!(
                  (isSeller && activeConv.sellerConfirmedHandover) ||
                  (!isSeller && activeConv.buyerConfirmedHandover)
                ) ? (
                  <button
                    type="button"
                    onClick={() => confirmHandover(activeConv.conversationId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark item collected / handover done
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Handover confirmed
                  </span>
                )}
              </div>

              {!isSeller && activeConv.buyerConfirmedHandover && !reviewSubmitted && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="border-t border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    Leave Demo rating:
                  </span>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-emerald-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                    <option value={2}>2 ★</option>
                    <option value={1}>1 ★</option>
                  </select>
                  <input
                    type="text"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Short feedback about meetup..."
                    className="flex-1 min-w-[160px] rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white"
                  >
                    Submit demo rating
                  </button>
                </form>
              )}

              {/* Quick Prompts & Input */}
              <div className="border-t border-slate-200 bg-white p-3 space-y-2.5">
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      disabled={isBlocked}
                      onClick={() => handleSend(p)}
                      className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(draft);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    disabled={isBlocked}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      isBlocked
                        ? 'You blocked this user. Unblock to message.'
                        : 'Type your message...'
                    }
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none disabled:bg-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={isBlocked || !draft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-950 px-4 py-2.5 text-xs font-bold text-lime-300 hover:bg-indigo-900 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
