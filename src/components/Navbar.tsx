import React, { useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  Menu,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';

export type AppRoute =
  | { page: 'landing' }
  | { page: 'marketplace'; query?: string; category?: string }
  | { page: 'listing'; listingId: string }
  | { page: 'sell' }
  | { page: 'chat'; conversationId?: string }
  | { page: 'verify' }
  | { page: 'auth'; mode?: 'login' | 'signup' }
  | { page: 'profile'; userId?: string }
  | { page: 'admin' }
  | { page: 'policy' };

interface NavbarProps {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ route, navigate }) => {
  const { currentUser, users, conversations, signInAsDemoRole, signOut, resetDemoData } =
    useLoopLane();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const demoSellers = users.filter((u) => u.uid.startsWith('demo-seller-'));
  const myConvCount = currentUser
    ? conversations.filter(
        (c) => c.buyerId === currentUser.uid || c.sellerId === currentUser.uid
      ).length
    : 0;

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
      active
        ? 'bg-indigo-950 text-white'
        : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-950'
    }`;

  const go = (next: AppRoute) => {
    setMobileOpen(false);
    setDemoMenuOpen(false);
    navigate(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Persistent Demo Mode Banner */}
      <div className="bg-indigo-950 text-white px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-bold text-slate-950">
              DEMO MODE
            </span>
            <span className="text-indigo-100">
              Demo mode — sample accounts and listings. Payments happen directly at meetup; no real verification is claimed.
            </span>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-medium text-lime-300 hover:bg-white/20"
          >
            <RotateCcw className="h-3 w-3" />
            Reset demo data
          </button>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => go({ page: 'landing' })}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-950 text-lime-400 shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-lg font-extrabold tracking-tight text-indigo-950 leading-none">
              LoopLane
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5">
              Buy smart. Sell easily. Stay on campus.
            </span>
          </div>
        </button>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={() => go({ page: 'marketplace' })}
            className={navLinkClass(route.page === 'marketplace')}
          >
            <ShoppingBag className="h-4 w-4" />
            Marketplace
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'sell' })}
            className={navLinkClass(route.page === 'sell')}
          >
            <PlusCircle className="h-4 w-4" />
            Sell an item
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'chat' })}
            className={navLinkClass(route.page === 'chat')}
          >
            <MessageSquare className="h-4 w-4" />
            Inbox
            {myConvCount > 0 && (
              <span className="ml-0.5 rounded-full bg-lime-400 px-1.5 py-0.2 text-[11px] font-bold text-slate-950">
                {myConvCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'verify' })}
            className={navLinkClass(route.page === 'verify')}
          >
            <ShieldCheck className="h-4 w-4" />
            Verify
          </button>
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => go({ page: 'admin' })}
              className={navLinkClass(route.page === 'admin')}
            >
              <ShieldAlert className="h-4 w-4" />
              Admin
            </button>
          )}
        </nav>

        {/* Right Controls: Quick Demo Switcher + Account */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setDemoMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-lime-400 bg-lime-50 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-lime-100"
            >
              <span>
                {currentUser ? `Demo: ${currentUser.fullName.split(' ')[0]}` : 'Demo Sign-in'}
              </span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {demoMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Presentation Quick Switch
                </p>
                <button
                  type="button"
                  onClick={() => {
                    signInAsDemoRole('buyer');
                    setDemoMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-indigo-50"
                >
                  <span>Continue as Demo Buyer</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                    Buyer
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signInAsDemoRole('admin');
                    setDemoMenuOpen(false);
                    navigate({ page: 'admin' });
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-indigo-50"
                >
                  <span>Continue as Demo Admin</span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                    Moderator
                  </span>
                </button>

                <div className="my-1.5 border-t border-slate-100" />
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Demo Sellers (Reply to Buyers)
                </p>
                {demoSellers.map((seller) => (
                  <button
                    key={seller.uid}
                    type="button"
                    onClick={() => {
                      signInAsDemoRole('seller', seller.uid);
                      setDemoMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-indigo-50"
                  >
                    <span className="font-medium">{seller.fullName}</span>
                    <span className="text-[10px] text-emerald-700">DEMO SELLER</span>
                  </button>
                ))}
                {currentUser && (
                  <>
                    <div className="my-1.5 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setDemoMenuOpen(false);
                      }}
                      className="w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {currentUser ? (
            <button
              type="button"
              onClick={() => go({ page: 'profile' })}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <UserIcon className="h-3.5 w-3.5 text-indigo-900" />
              <span>Profile</span>
              {currentUser.verificationStatus === 'Verified' && (
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go({ page: 'auth', mode: 'login' })}
              className="hidden sm:inline-flex items-center rounded-xl bg-indigo-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => go({ page: 'marketplace' })}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            <ShoppingBag className="h-4 w-4" /> Marketplace
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'sell' })}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            <PlusCircle className="h-4 w-4" /> Sell an item
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'chat' })}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            <MessageSquare className="h-4 w-4" /> Inbox ({myConvCount})
          </button>
          <button
            type="button"
            onClick={() => go({ page: 'verify' })}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            <ShieldCheck className="h-4 w-4" /> Campus verification
          </button>
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => go({ page: 'admin' })}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <ShieldAlert className="h-4 w-4" /> Admin dashboard
            </button>
          )}
          <div className="pt-2 border-t border-slate-100">
            {currentUser ? (
              <button
                type="button"
                onClick={() => go({ page: 'profile' })}
                className="flex w-full items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-900"
              >
                <UserIcon className="h-4 w-4" /> {currentUser.fullName} (Profile)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => go({ page: 'auth', mode: 'login' })}
                className="w-full rounded-xl bg-indigo-950 px-3 py-2.5 text-sm font-semibold text-white"
              >
                Sign in / Create account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
