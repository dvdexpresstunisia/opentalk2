import React, { useState, useEffect } from 'react';
import { MessageSquare, LayoutGrid, BarChart3, BookOpen, Settings, Wifi, WifiOff, Sparkles, Download, Sun, Moon } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../data/languages';
import type { TargetLanguage } from '../../types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface HeaderProps {
  currentView: 'scenarios' | 'chat' | 'stats' | 'vocabulary' | 'settings';
  onNavigate: (view: 'scenarios' | 'chat' | 'stats' | 'vocabulary' | 'settings') => void;
  selectedLanguage: TargetLanguage;
  onSelectLanguage: (lang: TargetLanguage) => void;
  activeSessionTitle?: string;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  selectedLanguage,
  onSelectLanguage,
  activeSessionTitle,
  theme = 'dark',
  onToggleTheme
}) => {
  const isOnline = useOnlineStatus();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <header id="main-header" className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors shrink-0 ${
      theme === 'light'
        ? 'bg-white/95 border-slate-200 text-slate-800 shadow-sm'
        : 'bg-slate-900/95 border-slate-800 text-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div 
            onClick={() => onNavigate('scenarios')}
            className="flex items-center gap-2 cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`font-bold text-base sm:text-lg tracking-tight truncate ${
                  theme === 'light' ? 'text-slate-900' : 'bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent'
                }`}>
                  OpenTalk<span className="text-indigo-500">.ai</span>
                </span>
                <span className="hidden xs:inline-block px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-md uppercase tracking-wider shrink-0">
                  Free PWA
                </span>
              </div>
              <p className={`text-xs hidden sm:block ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Alternative Open-Source à Talkpal</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (Desktop) */}
        <nav className={`hidden md:flex items-center gap-1 p-1 rounded-xl border transition-colors ${
          theme === 'light' ? 'bg-slate-100/90 border-slate-200' : 'bg-slate-800/60 border-slate-700/50'
        }`}>
          <button
            id="nav-scenarios-btn"
            onClick={() => onNavigate('scenarios')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'scenarios'
                ? 'bg-indigo-600 text-white shadow-md'
                : theme === 'light'
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Scénarios</span>
          </button>

          <button
            id="nav-chat-btn"
            onClick={() => onNavigate('chat')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'chat'
                ? 'bg-indigo-600 text-white shadow-md'
                : theme === 'light'
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
            {activeSessionTitle && (
              <span className="max-w-[100px] truncate text-xs opacity-80 font-normal">
                ({activeSessionTitle})
              </span>
            )}
          </button>

          <button
            id="nav-stats-btn"
            onClick={() => onNavigate('stats')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'stats'
                ? 'bg-indigo-600 text-white shadow-md'
                : theme === 'light'
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Progression</span>
          </button>

          <button
            id="nav-vocab-btn"
            onClick={() => onNavigate('vocabulary')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'vocabulary'
                ? 'bg-indigo-600 text-white shadow-md'
                : theme === 'light'
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Vocabulaire</span>
          </button>
        </nav>

        {/* Right Action Controls: Language Selector, Theme Toggle, PWA Install & Settings */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {/* Target Language Selector */}
          <div className="relative">
            <select
              id="language-selector"
              value={selectedLanguage.id}
              onChange={(e) => {
                const found = SUPPORTED_LANGUAGES.find((l) => l.id === e.target.value);
                if (found) onSelectLanguage(found);
              }}
              className={`border rounded-xl px-1.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-indigo-500 cursor-pointer transition-colors max-w-[90px] xs:max-w-[120px] sm:max-w-none truncate ${
                theme === 'light'
                  ? 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-750'
              }`}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id} className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-slate-900 text-slate-200'}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle Button */}
          <button
            id="theme-toggle-btn"
            onClick={onToggleTheme}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-amber-100/80 border-amber-300/80 text-amber-700 hover:bg-amber-200/80 shadow-sm'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:text-amber-400 hover:bg-slate-700/50'
            }`}
            title={theme === 'light' ? 'Basculer en mode sombre' : 'Basculer en mode clair'}
          >
            {theme === 'light' ? (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 fill-amber-500/20" />
            ) : (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
            )}
          </button>

          {/* Offline / Online Badge */}
          <div
            id="online-status-badge"
            className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1 rounded-full text-[11px] sm:text-xs font-semibold border transition-all ${
              isOnline
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
            }`}
            title={isOnline ? 'Connecté - Service IA en ligne' : 'Hors-ligne - Données enregistrées en local (IndexedDB)'}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            {isOnline ? <Wifi className="w-3.5 h-3.5 shrink-0 hidden sm:inline" /> : <WifiOff className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />}
            <span className="hidden sm:inline">{isOnline ? 'En ligne' : 'Hors ligne'}</span>
          </div>

          {/* PWA Install Button */}
          {isInstallable && (
            <button
              id="pwa-install-btn"
              onClick={handleInstallPWA}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-emerald-900/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installer PWA</span>
            </button>
          )}

          {/* Settings Button */}
          <button
            id="settings-trigger-btn"
            onClick={() => onNavigate('settings')}
            className={`p-1.5 sm:p-2 rounded-xl border transition-colors ${
              currentView === 'settings'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : theme === 'light'
                ? 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
            title="Paramètres de l'application"
          >
            <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className={`md:hidden flex items-center justify-around border-t py-1.5 px-1 transition-colors ${
        theme === 'light' ? 'bg-white/95 border-slate-200' : 'bg-slate-900/95 border-slate-800'
      }`}>
        <button
          onClick={() => onNavigate('scenarios')}
          className={`flex flex-col items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] transition-colors ${
            currentView === 'scenarios' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Scénarios</span>
        </button>
        <button
          onClick={() => onNavigate('chat')}
          className={`flex flex-col items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] transition-colors ${
            currentView === 'chat' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chat</span>
        </button>
        <button
          onClick={() => onNavigate('stats')}
          className={`flex flex-col items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] transition-colors ${
            currentView === 'stats' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Stats</span>
        </button>
        <button
          onClick={() => onNavigate('vocabulary')}
          className={`flex flex-col items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] transition-colors ${
            currentView === 'vocabulary' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Vocab.</span>
        </button>
      </div>
    </header>
  );
};
