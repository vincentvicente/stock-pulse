import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Dashboard from './pages/Dashboard';
import Learning from './pages/Learning';
import Analysis from './pages/Analysis';
import Portfolio from './pages/Portfolio';
import StockDetail from './pages/StockDetail';
import { KnowledgeCardProvider } from './contexts/KnowledgeCardContext.tsx';
import LanguageSwitcher from './components/LanguageSwitcher';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'text-white' : 'text-gray-400 hover:text-white transition-colors';

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <BrowserRouter>
      <KnowledgeCardProvider>
        <div className="min-h-screen bg-gray-950 text-white">
          <nav className="border-b border-gray-800 px-6 py-3">
            <div className="flex items-center">
              {/* Logo - always visible */}
              <NavLink to="/" className="font-bold text-lg text-emerald-400">
                StockPulse
              </NavLink>

              {/* Desktop nav links */}
              <div className="hidden md:flex gap-6 ml-6">
                <NavLink to="/" end className={navLinkClass}>
                  {t('nav.dashboard')}
                </NavLink>
                <NavLink to="/learning" className={navLinkClass}>
                  {t('nav.learning')}
                </NavLink>
                <NavLink to="/analysis" className={navLinkClass}>
                  {t('nav.analysis')}
                </NavLink>
                <NavLink to="/portfolio" className={navLinkClass}>
                  {t('nav.portfolio')}
                </NavLink>
              </div>

              {/* Right side: language switcher + hamburger */}
              <div className="ml-auto flex items-center gap-3">
                <LanguageSwitcher />
                {/* Hamburger button - mobile only */}
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
                  aria-label={t('nav.menu')}
                  aria-expanded={menuOpen}
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    {menuOpen ? (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </button>
              </div>
            </div>

            {/* Mobile dropdown menu */}
            {menuOpen && (
              <div className="md:hidden mt-3 pb-2 border-t border-gray-800 pt-3 flex flex-col gap-3">
                <NavLink to="/" end className={navLinkClass} onClick={handleNavClick}>
                  {t('nav.dashboard')}
                </NavLink>
                <NavLink to="/learning" className={navLinkClass} onClick={handleNavClick}>
                  {t('nav.learning')}
                </NavLink>
                <NavLink to="/analysis" className={navLinkClass} onClick={handleNavClick}>
                  {t('nav.analysis')}
                </NavLink>
                <NavLink to="/portfolio" className={navLinkClass} onClick={handleNavClick}>
                  {t('nav.portfolio')}
                </NavLink>
              </div>
            )}
          </nav>
          <main className="p-6">
            <Routes>
              <Route path="/" element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
              <Route path="/stock/:symbol" element={<ErrorBoundary><StockDetail /></ErrorBoundary>} />
              <Route path="/learning" element={<ErrorBoundary><Learning /></ErrorBoundary>} />
              <Route path="/analysis" element={<ErrorBoundary><Analysis /></ErrorBoundary>} />
              <Route path="/portfolio" element={<ErrorBoundary><Portfolio /></ErrorBoundary>} />
            </Routes>
          </main>
        </div>
      </KnowledgeCardProvider>
    </BrowserRouter>
  );
}

export default App;
