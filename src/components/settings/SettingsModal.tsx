import React, { useState, useEffect } from 'react';
import { db, ensureDefaultSettings } from '../../db';
import type { AppSettings } from '../../types';
import { Settings, ShieldCheck, Cpu, Volume2, CheckCircle2, RotateCcw, SlidersHorizontal } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    ensureDefaultSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  const handleSave = async (updated: AppSettings) => {
    setSettings(updated);
    if (updated.id) {
      await db.settings.put(updated);
    } else {
      await db.settings.add(updated);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Paramètres & Architecture IA</h1>
            <p className="text-xs text-slate-400">Configuration de l'application, du moteur d'IA et des données locales.</p>
          </div>
        </div>

        {savedSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Paramètres enregistrés avec succès dans IndexedDB !</span>
          </div>
        )}

        {/* Form Options */}
        <div className="space-y-6">
          {/* Section 1: General Preferences */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Préférences d'apprentissage</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Votre langue maternelle</label>
                <select
                  value={settings.nativeLanguage}
                  onChange={(e) => handleSave({ ...settings, nativeLanguage: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="fr">Français</option>
                  <option value="en">Anglais</option>
                  <option value="es">Espagnol</option>
                  <option value="de">Allemand</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Langue cible par défaut</label>
                <select
                  value={settings.defaultTargetLanguage}
                  onChange={(e) => handleSave({ ...settings, defaultTargetLanguage: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="en">Anglais (US)</option>
                  <option value="es">Espagnol</option>
                  <option value="de">Allemand</option>
                  <option value="it">Italien</option>
                  <option value="ja">Japonais</option>
                  <option value="zh">Chinois Mandarin</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Audio & Grammar Toggles */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Audio & Rétroaction</h3>

            <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-indigo-400" />
                <div>
                  <span className="text-sm font-medium text-white block">Lecture audio automatique</span>
                  <span className="text-xs text-slate-400">Lit automatiquement la réponse vocale de l'IA (Text-To-Speech).</span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={settings.autoAudioPlayback}
                onChange={(e) => handleSave({ ...settings, autoAudioPlayback: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <span className="text-sm font-medium text-white block">Analyse grammaticale automatique</span>
                  <span className="text-xs text-slate-400">Évalue chaque message utilisateur envoyé et propose des corrections.</span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={settings.autoGrammarCheck}
                onChange={(e) => handleSave({ ...settings, autoGrammarCheck: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Vitesse de synthèse vocale */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-3">
                <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
                <div>
                  <span className="text-sm font-medium text-white block">Vitesse de lecture vocale (Text-To-Speech)</span>
                  <span className="text-xs text-slate-400">Ajustez la vitesse de diction des réponses vocales de l'IA (lent, normal, rapide).</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {[
                  { rate: 0.75, label: 'Lent', speed: '0.75x' },
                  { rate: 1.0, label: 'Normal', speed: '1.0x' },
                  { rate: 1.25, label: 'Rapide', speed: '1.25x' }
                ].map(({ rate, label, speed }) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => handleSave({ ...settings, speechRate: rate })}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      settings.speechRate === rate
                        ? 'bg-indigo-600/20 border-indigo-500 text-white font-bold shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-medium">{label}</div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{speed}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: AI Provider Choice & WebLLM Local GPU */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              Fournisseur d'IA & Confidentialité
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => handleSave({ ...settings, aiProvider: 'gemini-server' })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  settings.aiProvider === 'gemini-server'
                    ? 'bg-indigo-950/40 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-white">Serveur Gemini API (Gratuit)</span>
                  {settings.aiProvider === 'gemini-server' && (
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Utilise le backend Express avec streaming ultra-rapide et feedback grammatical avancé via Gemini 3.6 Flash.
                </p>
              </div>

              <div
                onClick={() => handleSave({ ...settings, aiProvider: 'webllm-local' })}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  settings.aiProvider === 'webllm-local'
                    ? 'bg-indigo-950/40 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-white">WebLLM / Modèle Local WebGPU</span>
                  {settings.aiProvider === 'webllm-local' && (
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Exécute un modèle de langage (ex: Llama 3.2 1B) à 100% localement dans votre navigateur via WebGPU sans serveur.
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Privacy Manifesto */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200 block mb-0.5">Engagement Privacy-First & Open Source :</strong>
              Aucun paiement n'est requis ni demandé. Vos données de chat, de vocabulaire et de statistiques sont conservées à 100% dans IndexedDB sur votre appareil. Vous gardez le contrôle total de vos données.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
