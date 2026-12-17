import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { doc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase/config';
import { ThemeProvider } from './contexts/ThemeContext';
import { MusicPlayerProvider } from './contexts/MusicPlayerContext';
import { MemberProvider } from './contexts/MemberContext';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import Members from './components/Members';
import Discography from './components/Discography';
import Videos from './components/Videos';
import News from './components/News';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import PersistentPlayer from './components/PersistentPlayer';
import MessageButton from './components/MessageButton';
import BirthdayCelebration from './components/BirthdayCelebration';
import EventCountdown from './components/EventCountdown';
import FanCardButton from './components/FanCardButton';
import ThemeToggle from './components/ThemeToggle';
import BackToTop from './components/BackToTop';
import LoadingSkeleton from './components/LoadingSkeleton';
import { useScrollReveal } from './hooks/useScrollReveal';
import { useMusicPlayer } from './contexts/MusicPlayerContext';

// Route-level code splitting: the login/admin/message flow pulls in Firebase
// Auth and a lot of UI that the homepage never needs, so load it on demand.
const MessageKaiaPage = lazy(() => import('./components/MessageKaiaPage'));
const NotFound = lazy(() => import('./components/NotFound'));

const DesktopButtons = () => {
  const { isPlayerVisible } = useMusicPlayer();

  useEffect(() => {
    document.body.classList.toggle('player-open', isPlayerVisible);
    return () => document.body.classList.remove('player-open');
  }, [isPlayerVisible]);

  return (
    <div className="desktop-only-btns">
      <ThemeToggle />
      <MessageButton />
      <FanCardButton />
    </div>
  );
};

const HomePage = () => {
  useScrollReveal();
  return (
    <>
      <Header />
      <BirthdayCelebration />
      <EventCountdown />
      <Members />
      <Discography />
      <Videos />
      <News />
      {/* <Events /> */}
      <Footer />
      <ChatBot />
      <DesktopButtons />
      <BackToTop />
      <PersistentPlayer />
    </>
  );
};

function App() {
  useEffect(() => {
    // Track site visit once per session (guards against StrictMode double-invoke).
    // Deferred so it never blocks first paint.
    if (!sessionStorage.getItem('visited')) {
      sessionStorage.setItem('visited', '1');
      const visitRef = doc(db, 'stats', 'siteVisits');
      updateDoc(visitRef, { count: increment(1) })
        .catch(() => {
          // Doc doesn't exist yet, create it
          setDoc(visitRef, { count: 1 });
        });
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MusicPlayerProvider>
          <MemberProvider>
            <Router>
              <div className="App">
                <Suspense fallback={<LoadingSkeleton />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/message-kaia" element={<MessageKaiaPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </div>
            </Router>
          </MemberProvider>
        </MusicPlayerProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
