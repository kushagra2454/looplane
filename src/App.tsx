import React, { useState } from 'react';
import { LoopLaneHelper } from './components/LoopLaneHelper';
import { Navbar, type AppRoute } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { LoopLaneProvider } from './context/LoopLaneContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { ChatPage } from './pages/ChatPage';
import { LandingPage } from './pages/LandingPage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { PolicyPage } from './pages/PolicyPage';
import { ProfilePage } from './pages/ProfilePage';
import { SellPage } from './pages/SellPage';
import { VerificationPage } from './pages/VerificationPage';

const AppContent: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>({ page: 'landing' });

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf8] text-slate-900">
      <Navbar route={route} navigate={navigate} />

      <main className="flex-1">
        {route.page === 'landing' && <LandingPage navigate={navigate} />}
        {route.page === 'marketplace' && (
          <MarketplacePage
            key={`${route.query ?? ''}-${route.category ?? 'All'}`}
            initialQuery={route.query}
            initialCategory={route.category}
            navigate={navigate}
          />
        )}
        {route.page === 'listing' && (
          <ListingDetailPage listingId={route.listingId} navigate={navigate} />
        )}
        {route.page === 'sell' && <SellPage navigate={navigate} />}
        {route.page === 'chat' && (
          <ChatPage
            key={route.conversationId ?? 'inbox'}
            initialConversationId={route.conversationId}
            navigate={navigate}
          />
        )}
        {route.page === 'verify' && <VerificationPage navigate={navigate} />}
        {route.page === 'auth' && (
          <AuthPage initialMode={route.mode} navigate={navigate} />
        )}
        {route.page === 'profile' && (
          <ProfilePage userId={route.userId} navigate={navigate} />
        )}
        {route.page === 'admin' && <AdminPage navigate={navigate} />}
        {route.page === 'policy' && <PolicyPage navigate={navigate} />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 px-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <p>
            <strong className="text-indigo-950">LoopLane</strong> — Buy smart. Sell easily. Stay
            on campus. (Demo mode: sample accounts, ratings &amp; listings)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Pay the seller at meetup • Meet at public campus spots</span>
            <button
              type="button"
              onClick={() => navigate({ page: 'policy' })}
              className="font-semibold text-indigo-900 hover:underline"
            >
              Safety, Privacy &amp; Rules
            </button>
          </div>
        </div>
      </footer>

      <LoopLaneHelper />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <LoopLaneProvider>
      <AppContent />
    </LoopLaneProvider>
  );
}

export default App;
