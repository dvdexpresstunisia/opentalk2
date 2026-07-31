import React, { useState, useEffect, useRef } from 'react';
import { Mic, Volume2, CheckCircle2, AlertCircle, Sliders, Play, Square, RefreshCw, X, ShieldCheck, HelpCircle } from 'lucide-react';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import type { TargetLanguage } from '../../types';

interface AudioSetupGuideProps {
  targetLanguage: TargetLanguage;
  onClose: () => void;
  onComplete?: () => void;
}

export const AudioSetupGuide: React.FC<AudioSetupGuideProps> = ({
  targetLanguage,
  onClose,
  onComplete
}) => {
  const [activeTab, setActiveTab] = useState<'mic' | 'sensitivity' | 'speaker'>('mic');
  const [permissionState, setPermissionState] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Audio level meter
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [maxDetectedLevel, setMaxDetectedLevel] = useState<number>(0);
  
  // Sensitivity setting (1: low/noisy room, 2: normal, 3: high/quiet room)
  const [sensitivity, setSensitivity] = useState<number>(2);
  const [noiseSuppression, setNoiseSuppression] = useState<boolean>(true);

  // Quick mic test recorder
  const [isRecordingTest, setIsRecordingTest] = useState<boolean>(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingTest, setIsPlayingTest] = useState<boolean>(false);
  
  // TTS output test
  const { isSpeaking, speak, stop: stopTTS } = useSpeechSynthesis();
  const [ttsTested, setTtsTested] = useState<boolean>(false);

  // Refs for Web Audio API
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  // MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // 1. Initialize Micro Stream and Level Meter
  const startMicTest = async () => {
    setErrorMessage(null);
    stopMicTest();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setPermissionState('denied');
      setErrorMessage("Votre navigateur ne supporte pas l'accès direct au microphone.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: noiseSuppression,
          autoGainControl: true
        }
      });

      mediaStreamRef.current = stream;
      setPermissionState('granted');

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.5;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateLevel = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);

          // Calculate average audio level percentage
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          const percentage = Math.min(100, Math.round((avg / 128) * 100 * (sensitivity / 2)));
          
          setAudioLevel(percentage);
          setMaxDetectedLevel((prev) => Math.max(prev, percentage));

          animationFrameRef.current = requestAnimationFrame(updateLevel);
        };

        updateLevel();
      }
    } catch (err: any) {
      console.warn("Microphone access error during setup:", err);
      setPermissionState('denied');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage("L'accès au microphone a été refusé. Cliquez sur l'icône de cadenas près de l'URL pour autoriser le micro.");
      } else if (err.name === 'NotFoundError') {
        setErrorMessage("Aucun microphone détecté sur cet appareil.");
      } else {
        setErrorMessage("Impossible d'accéder au microphone.");
      }
    }
  };

  const stopMicTest = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  };

  useEffect(() => {
    startMicTest();
    return () => {
      stopMicTest();
      stopTTS();
    };
  }, [sensitivity, noiseSuppression]);

  // Record a short test sample to play back to the user
  const handleToggleRecordTest = async () => {
    if (isRecordingTest) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingTest(false);
    } else {
      // Start recording
      setRecordedAudioUrl(null);
      audioChunksRef.current = [];

      try {
        const stream = mediaStreamRef.current || await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(audioBlob);
          setRecordedAudioUrl(url);
        };

        recorder.start();
        setIsRecordingTest(true);

        // Auto-stop after 4 seconds
        setTimeout(() => {
          if (recorder.state === 'recording') {
            recorder.stop();
            setIsRecordingTest(false);
          }
        }, 4000);
      } catch (err) {
        console.error("Failed to record audio test sample:", err);
      }
    }
  };

  const handlePlayTestAudio = () => {
    if (!recordedAudioUrl) return;
    const audio = new Audio(recordedAudioUrl);
    setIsPlayingTest(true);
    audio.play();
    audio.onended = () => setIsPlayingTest(false);
    audio.onerror = () => setIsPlayingTest(false);
  };

  const handleTestTTS = () => {
    const testPhrases: Record<string, string> = {
      'en-US': "Hello! Welcome to your language practice session. Audio is working perfectly.",
      'es-ES': "¡Hola! Bienvenido a tu sesión de práctica. El sonido funciona perfectamente.",
      'de-DE': "Hallo! Willkommen zu deiner Sprachübung. Der Ton funktioniert perfekt.",
      'fr-FR': "Bonjour ! Bienvenue dans votre session de pratique orale. Le son fonctionne parfaitement."
    };
    const sampleText = testPhrases[targetLanguage.code] || testPhrases['fr-FR'];
    speak(sampleText, targetLanguage.voiceLang, 1.0);
    setTtsTested(true);
  };

  const isSetupReady = permissionState === 'granted' || ttsTested;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div 
        id="audio-setup-guide-modal"
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">Guide & Test Audio</h3>
              <p className="text-xs text-slate-400">Vérification du microphone et réglage de la voix</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-2 sm:px-4 pt-2 gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
          {[
            { id: 'mic', label: '1. Micro', fullLabel: '1. Test Microphone', icon: Mic },
            { id: 'sensitivity', label: '2. Réglages', fullLabel: '2. Sensibilité & Bruit', icon: Sliders },
            { id: 'speaker', label: '3. Voix IA', fullLabel: '3. Voix de l\'IA', icon: Volume2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'border-indigo-500 text-indigo-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="sm:hidden">{tab.label}</span>
                <span className="hidden sm:inline">{tab.fullLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          {/* TAB 1: MIC TEST */}
          {activeTab === 'mic' && (
            <div className="space-y-5">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Statut du microphone</span>
                  {permissionState === 'granted' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3.5 h-3.5" /> Autorisé & Actif
                    </span>
                  )}
                  {permissionState === 'denied' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                      <AlertCircle className="w-3.5 h-3.5" /> Accès Refusé
                    </span>
                  )}
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Realtime Audio Volume Meter */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Niveau de captation vocale :</span>
                    <span className="font-mono font-bold">{audioLevel}%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800 flex items-center">
                    <div
                      className={`h-full rounded-full transition-all duration-75 ${
                        audioLevel > 60
                          ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                          : audioLevel > 15
                          ? 'bg-indigo-500 shadow-sm shadow-indigo-500/50'
                          : 'bg-slate-700'
                      }`}
                      style={{ width: `${Math.max(4, audioLevel)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 italic">
                    Parlez à voix haute pour vérifier la jauge verte.
                  </p>
                </div>
              </div>

              {/* Sample Recording Playback Test */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300">Test d'écoute rapide (Échantillon de 4 sec)</h4>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleToggleRecordTest}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isRecordingTest
                        ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {isRecordingTest ? (
                      <>
                        <Square className="w-3.5 h-3.5" /> Enregistrement...
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" /> Tester mon enregistrement
                      </>
                    )}
                  </button>

                  {recordedAudioUrl && (
                    <button
                      onClick={handlePlayTestAudio}
                      disabled={isPlayingTest}
                      className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isPlayingTest ? "Lecture..." : "Réécouter ma voix"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SENSITIVITY & NOISE */}
          {activeTab === 'sensitivity' && (
            <div className="space-y-5">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Gain & Sensibilité du micro</label>
                  <p className="text-[11px] text-slate-400">
                    Ajustez si la reconnaissance vocale manque des mots ou capte trop de bruit de fond.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { level: 1, label: 'Faible', desc: 'Pièce bruyante' },
                    { level: 2, label: 'Optimale', desc: 'Recommandé' },
                    { level: 3, label: 'Haute', desc: 'Chuchotement' }
                  ].map((opt) => (
                    <button
                      key={opt.level}
                      onClick={() => setSensitivity(opt.level)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        sensitivity === opt.level
                          ? 'border-indigo-500 bg-indigo-500/10 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{opt.label}</div>
                      <div className="text-[10px] text-slate-400">{opt.desc}</div>
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">Réduction active du bruit ambiant</span>
                    <p className="text-[11px] text-slate-400">Supprime le souffle des ventilateurs et bruits d'arrière-plan</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={noiseSuppression}
                    onChange={(e) => setNoiseSuppression(e.target.checked)}
                    className="w-4 h-4 accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SPEAKER & TTS TEST */}
          {activeTab === 'speaker' && (
            <div className="space-y-5">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-300">Vérification des haut-parleurs / écouteurs</h4>
                  <p className="text-[11px] text-slate-400">
                    Assurez-vous d'entendre clairement la réponse audio prononcée par l'IA en {targetLanguage.name}.
                  </p>
                </div>

                <button
                  onClick={handleTestTTS}
                  disabled={isSpeaking}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce' : ''}`} />
                  <span>{isSpeaking ? "Écoute en cours..." : `Tester la voix (${targetLanguage.name})`}</span>
                </button>

                {ttsTested && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>Synthèse vocale validée ! Vous pouvez dialoguer sans encombre.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            onClick={startMicTest}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>

          <button
            onClick={() => {
              if (onComplete) onComplete();
              onClose();
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Terminer le test & Répondre</span>
          </button>
        </div>
      </div>
    </div>
  );
};
