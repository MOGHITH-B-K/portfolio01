import React, { useState, useEffect, useCallback } from 'react';
import { PortfolioData } from './types/portfolio';
import {
  DEFAULTS,
  fetchPortfolioFromSupabase,
  subscribeRealtime,
  SESSION_KEY,
  getSupabaseClient,
  getCachedPortfolio,
  saveCachedPortfolio,
  PORTFOLIO_CACHE_KEY
} from './services/supabase';
import { Header } from './components/public/Header';
import { Hero } from './components/public/Hero';
import { About } from './components/public/About';
import { ExperienceEducation } from './components/public/ExperienceEducation';
import { Projects } from './components/public/Projects';
import { Certificates } from './components/public/Certificates';
import { Contact } from './components/public/Contact';
import { Footer } from './components/public/Footer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminConsole } from './components/admin/AdminConsole';
import { Toast } from './components/common/Toast';
import { sanitizeSectionOrder } from './utils/order';

export const App: React.FC = () => {
  const [data, setData] = useState<PortfolioData>(() => getCachedPortfolio());
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // View state: 'public' | 'admin'
  const [currentView, setCurrentView] = useState<'public' | 'admin'>(() => {
    return window.location.hash === '#admin' || window.location.pathname === '/admin'
      ? 'admin'
      : 'public';
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const loadData = useCallback(async () => {
    const res = await fetchPortfolioFromSupabase();
    if (res.ok) {
      setData(res.data);
      setIsConnected(true);
    } else {
      setIsConnected(false);
      if (res.error) {
        console.warn('Supabase fetch issue:', res.error);
      }
    }
    return res.ok;
  }, []);

  // Initial load & realtime sync
  useEffect(() => {
    loadData();

    // Subscribe to realtime changes
    const unsubscribe = subscribeRealtime(() => {
      loadData();
    });

    // Hash change handler for #admin
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setCurrentView('admin');
      } else if (window.location.hash === '' || window.location.hash === '#top') {
        setCurrentView('public');
      }
    };

    // Secret shortcut to open admin (Ctrl+Shift+A or Alt+A)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') ||
        (e.altKey && e.key.toLowerCase() === 'a')
      ) {
        e.preventDefault();
        window.location.hash = 'admin';
        setCurrentView('admin');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [loadData]);

  // Sync body class for effects
  useEffect(() => {
    const fx = data.profile.effects || { typewriter: true, slides: true, blink: true };
    if (fx.blink) {
      document.body.classList.add('fx-blink-on');
    } else {
      document.body.classList.remove('fx-blink-on');
    }
  }, [data.profile.effects]);

  const handleOpenAdmin = () => {
    window.location.hash = 'admin';
    setCurrentView('admin');
  };

  const handleBackToSite = () => {
    window.location.hash = '';
    setCurrentView('public');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAdminAuthenticated(false);
    showToast('Logged out of admin console');
  };

  const handleLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    showToast('Admin access unlocked ✓');
  };

  return (
    <div className="min-h-screen text-[var(--ink)]">
      {/* Toast Notification */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {currentView === 'admin' ? (
        isAdminAuthenticated ? (
          <AdminConsole
            data={data}
            isConnected={isConnected}
            onDataChange={(next) => {
              setData(next);
              saveCachedPortfolio(next);
            }}
            onBackToSite={handleBackToSite}
            onLogout={handleLogout}
            onToast={showToast}
            onTestConnection={loadData}
          />
        ) : (
          <AdminLogin
            onLoginSuccess={handleLoginSuccess}
            onBackToSite={handleBackToSite}
          />
        )
      ) : (
        <div className="flex flex-col min-h-screen">
          <Header
            onOpenAdmin={handleOpenAdmin}
            brandName={data.profile.name}
            isBlinkOn={data.profile.effects?.blink}
            sectionOrder={sanitizeSectionOrder(data.profile.section_order || data.profile.sectionOrder)}
          />
          <main id="top" className="flex-1">
            <Hero
              profile={data.profile}
              experience={data.experience}
              projects={data.projects}
              certificates={data.certificates}
              socials={data.contact.socials || []}
            />
            {sanitizeSectionOrder(data.profile.section_order || data.profile.sectionOrder).map((key) => {
              switch (key) {
                case 'about':
                  return <About key="about" profile={data.profile} />;
                case 'projects':
                  return <Projects key="projects" projects={data.projects} />;
                case 'experience':
                  return (
                    <ExperienceEducation
                      key="experience"
                      experience={data.experience}
                      education={data.education}
                    />
                  );
                case 'certificates':
                  return <Certificates key="certificates" certificates={data.certificates} />;
                case 'contact':
                  return <Contact key="contact" contact={data.contact} />;
                default:
                  return null;
              }
            })}
          </main>
          <Footer
            name={data.profile.name}
            isConnected={isConnected}
            onOpenAdmin={handleOpenAdmin}
          />
        </div>
      )}
    </div>
  );
};

export default App;
