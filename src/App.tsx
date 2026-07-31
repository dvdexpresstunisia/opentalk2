/**
 * OpenTalk AI - Clone 100% Gratuit & Privacy-First de Talkpal.ai
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { ScenarioSelector } from './components/scenarios/ScenarioSelector';
import { ChatContainer } from './components/chat/ChatContainer';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { VocabularyBook } from './components/vocabulary/VocabularyBook';
import { SettingsModal } from './components/settings/SettingsModal';
import { SUPPORTED_LANGUAGES } from './data/languages';
import { SCENARIOS } from './data/scenarios';
import { getUserProfile } from './db';
import type { TargetLanguage, Scenario, UserProfile } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'scenarios' | 'chat' | 'stats' | 'vocabulary' | 'settings'>('scenarios');
  const [selectedLanguage, setSelectedLanguage] = useState<TargetLanguage>(SUPPORTED_LANGUAGES[0]); // English default
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(SCENARIOS[0]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Theme State ('dark' or 'light')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('opentalk_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('opentalk_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      document.body.style.backgroundColor = '#020617';
      document.body.style.color = '#f8fafc';
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#0f172a';
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    getUserProfile().then((profile) => {
      setUserProfile(profile);
    });
  }, []);

  const handleSelectScenario = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setCurrentView('chat');
  };

  return (
    <div className={`h-dvh max-h-dvh transition-colors font-sans selection:bg-indigo-500 selection:text-white flex flex-col overflow-hidden ${
      theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      <Header
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        activeSessionTitle={selectedScenario.title}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className={`flex-1 min-h-0 flex flex-col ${currentView === 'chat' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        {currentView === 'scenarios' && (
          <ScenarioSelector
            selectedLanguage={selectedLanguage}
            onSelectScenario={handleSelectScenario}
          />
        )}

        {currentView === 'chat' && (
          <ChatContainer
            scenario={selectedScenario}
            targetLanguage={selectedLanguage}
            onBackToScenarios={() => setCurrentView('scenarios')}
          />
        )}

        {currentView === 'stats' && <UserDashboard />}

        {currentView === 'vocabulary' && <VocabularyBook selectedLanguage={selectedLanguage} />}

        {currentView === 'settings' && <SettingsModal />}
      </main>
    </div>
  );
}
