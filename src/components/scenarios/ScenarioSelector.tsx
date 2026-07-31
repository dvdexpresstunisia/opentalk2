import React, { useState } from 'react';
import { SCENARIOS } from '../../data/scenarios';
import type { Scenario, TargetLanguage } from '../../types';
import { 
  UtensilsCrossed, Briefcase, Hotel, MapPin, Handshake, Coffee, 
  Sparkles, Plus, Play, ShieldCheck, ChevronRight
} from 'lucide-react';

interface ScenarioSelectorProps {
  selectedLanguage: TargetLanguage;
  onSelectScenario: (scenario: Scenario) => void;
}

const iconMap: Record<string, React.ReactNode> = {
  UtensilsCrossed: <UtensilsCrossed className="w-5 h-5 text-amber-400" />,
  Briefcase: <Briefcase className="w-5 h-5 text-blue-400" />,
  Hotel: <Hotel className="w-5 h-5 text-purple-400" />,
  MapPin: <MapPin className="w-5 h-5 text-emerald-400" />,
  Handshake: <Handshake className="w-5 h-5 text-indigo-400" />,
  Coffee: <Coffee className="w-5 h-5 text-pink-400" />
};

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  selectedLanguage,
  onSelectScenario
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customRole, setCustomRole] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);

  const filteredScenarios = activeCategory === 'all'
    ? SCENARIOS
    : SCENARIOS.filter((s) => s.category === activeCategory);

  const handleCreateCustomScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !customRole) return;

    const newScenario: Scenario = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      description: `Scénario personnalisé : ${customRole}`,
      category: 'daily',
      difficulty: 'B1',
      icon: 'Sparkles',
      role: customRole,
      userRole: 'Apprenant en langue',
      prompt: customPrompt || `Vous êtes ${customRole}. Interagissez avec l'utilisateur dans la langue ${selectedLanguage.name}.`,
      initialMessage: {
        [selectedLanguage.id]: `Hello! I am ready to practice in ${selectedLanguage.name}. What shall we discuss?`
      },
      suggestedPhrases: ["Bonjour, prêt pour pratiquer !", "Commençons notre échange."]
    };

    onSelectScenario(newScenario);
    setShowCustomModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Banner / Hero Statement */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-5 sm:mb-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] sm:text-xs font-semibold rounded-full mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>100% Gratuit • Sans Inscription • Privacy First</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight mb-2 leading-snug">
            Pratiquez l'apprentissage du {selectedLanguage.name} {selectedLanguage.flag} avec l'IA
          </h1>
          <p className="text-slate-300 text-xs sm:text-base leading-relaxed mb-4 sm:mb-6">
            Choisissez un scénario d'immersion interactive, discutez en temps réel avec feedback grammatical instantané et progression sauvegardée localement dans votre navigateur.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="custom-scenario-btn"
              onClick={() => setShowCustomModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Créer un scénario sur-mesure</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-1.5 sm:gap-2 mb-4 sm:mb-6 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0">
        {[
          { id: 'all', label: 'Tous les scénarios' },
          { id: 'daily', label: 'Vie quotidienne' },
          { id: 'work', label: 'Monde du travail' },
          { id: 'travel', label: 'Voyages & Transport' },
          { id: 'social', label: 'Vie sociale' }
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all shrink-0 cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-indigo-600 text-white shadow-md font-semibold'
                : 'bg-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
        {filteredScenarios.map((scenario) => {
          const initialGreeting =
            scenario.initialMessage[selectedLanguage.id] ||
            scenario.initialMessage['en'] ||
            Object.values(scenario.initialMessage)[0];

          return (
            <div
              key={scenario.id}
              id={`scenario-card-${scenario.id}`}
              className="group bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 sm:p-6 transition-all duration-300 flex flex-col justify-between hover:shadow-xl hover:shadow-indigo-500/10"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3 sm:mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                    {iconMap[scenario.icon] || <Sparkles className="w-5 h-5 text-indigo-400" />}
                  </div>
                  <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-bold bg-slate-800 text-indigo-400 border border-slate-700/80 rounded-md shrink-0">
                    Niveau {scenario.difficulty}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white mb-1.5 sm:mb-2 group-hover:text-indigo-400 transition-colors">
                  {scenario.title}
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
                  {scenario.description}
                </p>

                {/* Initial greeting preview */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 sm:p-3 mb-3.5 sm:mb-4">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Premier message ({selectedLanguage.name})
                  </span>
                  <p className="text-xs text-slate-300 italic line-clamp-2">
                    "{initialGreeting}"
                  </p>
                </div>
              </div>

              <button
                id={`start-scenario-${scenario.id}`}
                onClick={() => onSelectScenario(scenario)}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 hover:border-indigo-600 font-semibold text-xs sm:text-sm py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Commencer la conversation</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Modal: Custom Scenario */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg sm:text-xl font-bold text-white mb-1">Créer un rôle personnalisé</h3>
            <p className="text-slate-400 text-xs mb-4">
              Définissez n'importe quelle situation ou contexte dans lequel vous souhaitez vous entraîner.
            </p>

            <form onSubmit={handleCreateCustomScenario} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Titre du scénario</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Négocier le prix d'un vélo à Berlin"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Rôle de l'IA</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Un vendeur passionné et bavard"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Directives système (Optionnel)</label>
                <textarea
                  rows={3}
                  placeholder="Ex: Utilisez un vocabulaire simple et corrigez doucement mes erreurs."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-xl shadow-md cursor-pointer"
                >
                  Démarrer ce rôle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
