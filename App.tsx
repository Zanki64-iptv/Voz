
import React, { useState, useEffect, useCallback } from 'react';
import SelectInput from './components/SelectInput';
import LoadingSpinner from './components/LoadingSpinner';
import HistoryList from './components/HistoryList';
import SliderInput from './components/SliderInput';
import LiveConversation from './components/LiveConversation';
import { VOICES, STYLES, ACCENTS, PITCH_MAP, SPEED_MAP, CARTOON_VOICES } from './constants';
import { generateSpeech } from './services/geminiService';
import type { VoiceName, HistoryItem, Style, Accent } from './types';

type UserSettings = {
  voice: VoiceName;
  pitch: number;
  speed: number;
  style: Style;
  accent: Accent;
};

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'tts' | 'live'>('tts');

    // State for TTS
    const [text, setText] = useState<string>("Olá! Eu sou um gerador de voz com IA. Escreva algo aqui e eu lerei para você.");
    const [voice, setVoice] = useState<VoiceName>('Sadachbia');
    const [pitch, setPitch] = useState<number>(3);
    const [speed, setSpeed] = useState<number>(3);
    const [style, setStyle] = useState<Style>('neutro');
    const [accent, setAccent] = useState<Accent>('brasileiro-carioca');
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('voiceHistory');
            if (storedHistory) setHistory(JSON.parse(storedHistory));
            const storedSettings = localStorage.getItem('userSettings');
            if (storedSettings) {
                const settings: UserSettings = JSON.parse(storedSettings);
                setVoice(settings.voice ?? 'Sadachbia');
                setPitch(settings.pitch ?? 3);
                setSpeed(settings.speed ?? 3);
                setStyle(settings.style ?? 'neutro');
                setAccent(settings.accent ?? 'brasileiro-carioca');
            }
        } catch (e) {
            console.error("Failed to load data from localStorage", e);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('voiceHistory', JSON.stringify(history));
        } catch (e) {
            console.error("Failed to save history to localStorage", e);
        }
    }, [history]);

    useEffect(() => {
        try {
            const settings: UserSettings = { voice, pitch, speed, style, accent };
            localStorage.setItem('userSettings', JSON.stringify(settings));
        } catch (e) {
            console.error("Failed to save settings to localStorage", e);
        }
    }, [voice, pitch, speed, style, accent]);

    const handleGenerateSpeech = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const dataUrl = await generateSpeech(text, voice, pitch, speed, style, accent);
            setAudioUrl(dataUrl);
            const newHistoryItem: HistoryItem = {
                id: Date.now(), text, audioDataUrl: dataUrl, voice, pitch, speed, style, accent,
                createdAt: new Date().toISOString(),
            };
            setHistory(prev => [newHistoryItem, ...prev].slice(0, 10));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [text, voice, pitch, speed, style, accent]);

    const handlePlayFromHistory = (audioDataUrl: string) => setAudioUrl(audioDataUrl);
    const handleDeleteFromHistory = (id: number) => setHistory(prev => prev.filter(item => item.id !== id));
    const handleClearHistory = () => {
        if (window.confirm("Você tem certeza que deseja limpar todo o histórico?")) {
            setHistory([]);
        }
    };
    
    const TabButton: React.FC<{tabName: 'tts' | 'live'; label: string}> = ({ tabName, label }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-2 text-sm sm:text-base font-semibold rounded-t-lg transition-colors duration-300 focus:outline-none ${
                activeTab === tabName
                    ? 'bg-gray-800 text-purple-400 border-b-2 border-purple-400'
                    : 'text-gray-400 hover:text-white'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="bg-gray-900 min-h-screen text-white font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
            <header className="w-full max-w-5xl text-center mb-6">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                    Gerador de Voz com IA
                </h1>
                <p className="text-gray-400 mt-2">
                    Dê vida ao seu texto com vozes personalizadas e converse em tempo real com Gemini.
                </p>
            </header>
            
            <div className="w-full max-w-5xl flex justify-center border-b border-gray-700">
                <TabButton tabName="tts" label="Gerador de Voz (TTS)" />
                <TabButton tabName="live" label="Conversa ao Vivo" />
            </div>

            <main className="w-full max-w-5xl mt-8">
                {activeTab === 'tts' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
                        <div className="bg-gray-800 p-6 rounded-xl shadow-lg space-y-6">
                            <h2 className="text-2xl font-semibold border-b border-gray-700 pb-3">Controles</h2>
                            <div>
                                <label htmlFor="text-input" className="block mb-2 text-sm font-medium text-gray-300">Texto para Falar</label>
                                <textarea id="text-input" rows={5} className="w-full p-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500" placeholder="Digite seu texto aqui..." value={text} onChange={(e) => setText(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="voice-select" className="block mb-2 text-sm font-medium text-gray-300">Voz</label>
                                    <select id="voice-select" value={voice} onChange={(e) => setVoice(e.target.value as VoiceName)} className="w-full p-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500">
                                        <optgroup label="Vozes Base">
                                            {VOICES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </optgroup>
                                        <optgroup label="Vozes de Personagens">
                                            {CARTOON_VOICES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </optgroup>
                                    </select>
                                </div>
                                <SelectInput id="accent-select" label="Sotaque" value={accent} onChange={e => setAccent(e.target.value as Accent)} options={ACCENTS} />
                            </div>
                            <div className="space-y-4">
                                <SliderInput id="pitch-slider" label="Tom de Voz" value={pitch} onChange={e => setPitch(Number(e.target.value))} min={1} max={5} step={1} displayValue={PITCH_MAP[pitch]?.label} />
                                <SliderInput id="speed-slider" label="Velocidade" value={speed} onChange={e => setSpeed(Number(e.target.value))} min={1} max={5} step={1} displayValue={SPEED_MAP[speed]?.label} />
                            </div>
                            <SelectInput id="style-select" label="Estilo" value={style} onChange={e => setStyle(e.target.value as Style)} options={STYLES} />
                            <button onClick={handleGenerateSpeech} disabled={isLoading || !text.trim()} className="w-full flex items-center justify-center font-bold py-3 px-4 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isLoading ? <LoadingSpinner /> : 'Gerar Áudio'}
                            </button>
                            {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
                        </div>

                        <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col items-center justify-center min-h-[300px]">
                            <h2 className="text-2xl font-semibold w-full text-center border-b border-gray-700 pb-3 mb-6">Resultado</h2>
                            {audioUrl ? (
                                <div className="w-full">
                                    <audio controls autoPlay key={audioUrl} className="w-full"><source src={audioUrl} type="audio/wav" />Seu navegador não suporta o elemento de áudio.</audio>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0M8.464 15.536a5 5 0 010-7.072" /></svg>
                                    <p className="mt-4">O áudio gerado aparecerá aqui.</p>
                                </div>
                            )}
                        </div>
                        <HistoryList history={history} onPlay={handlePlayFromHistory} onDelete={handleDeleteFromHistory} onClear={handleClearHistory} />
                    </div>
                )}
                {activeTab === 'live' && (
                    <LiveConversation />
                )}
            </main>
        </div>
    );
};

export default App;
