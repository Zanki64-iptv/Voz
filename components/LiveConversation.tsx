
import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { TranscriptItem } from '../types';
// FIX: The 'decode' function is now properly imported, and the unused 'encode' function has been removed.
// FIX: Imported LiveSession type from geminiService where it is now defined.
import { connectToLiveSession, createBlob, decodeAudioData, decode, type LiveSession } from '../services/geminiService';
// FIX: Removed import for non-exported LiveSession type.
import type { LiveServerMessage } from '@google/genai';
import LoadingSpinner from './LoadingSpinner';

const LiveConversation: React.FC = () => {
    const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
    const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
    const [error, setError] = useState<string | null>(null);

    const sessionRef = useRef<LiveSession | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    
    const cleanup = useCallback(() => {
        console.log('Cleaning up resources...');
        setStatus('idle');
        
        // Stop audio playback
        audioSourcesRef.current.forEach(source => source.stop());
        audioSourcesRef.current.clear();

        // Stop microphone stream
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }

        // Disconnect audio nodes
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamSourceRef.current) {
            mediaStreamSourceRef.current.disconnect();
            mediaStreamSourceRef.current = null;
        }

        // Close audio contexts
        if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
            inputAudioContextRef.current.close();
            inputAudioContextRef.current = null;
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            outputAudioContextRef.current.close();
            outputAudioContextRef.current = null;
        }
        
        // Close Gemini session
        if (sessionRef.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }
    }, []);

    const handleMessage = useCallback(async (message: LiveServerMessage) => {
        if (message.serverContent?.inputTranscription || message.serverContent?.outputTranscription) {
            setTranscript(prev => {
                const newTranscript = [...prev];
                let currentItem: TranscriptItem | undefined;
                let sender: 'user' | 'model' | undefined;
                let text = '';
                
                if (message.serverContent.inputTranscription) {
                    sender = 'user';
                    text = message.serverContent.inputTranscription.text;
                } else if (message.serverContent.outputTranscription) {
                    sender = 'model';
                    text = message.serverContent.outputTranscription.text;
                }
                
                if (!sender) return newTranscript;

                currentItem = newTranscript.find(item => !item.isFinal && item.sender === sender);
                
                if (currentItem) {
                    currentItem.text += text;
                } else {
                    newTranscript.push({ id: `item-${Date.now()}-${Math.random()}`, sender, text, isFinal: false });
                }

                if (message.serverContent.turnComplete) {
                   newTranscript.forEach(item => item.isFinal = true);
                }

                return newTranscript;
            });
        }
        
        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
        if (base64Audio && outputAudioContextRef.current) {
            const outputContext = outputAudioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputContext.currentTime);

            const audioBuffer = await decodeAudioData(decode(base64Audio), outputContext, 24000, 1);
            const source = outputContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputContext.destination);

            source.addEventListener('ended', () => {
                audioSourcesRef.current.delete(source);
            });
            
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            audioSourcesRef.current.add(source);
        }

        if (message.serverContent?.interrupted) {
            audioSourcesRef.current.forEach(source => source.stop());
            audioSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
        }

    }, []);

    const startConversation = useCallback(async () => {
        cleanup(); // Clean up any previous session
        setTranscript([]);
        setError(null);
        setStatus('connecting');

        try {
            mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

            // FIX: Corrected callback property names to be all lowercase as expected by the SDK.
            const sessionPromise = connectToLiveSession({
                onopen: () => {
                    console.log('Session opened.');
                    if (!mediaStreamRef.current) return;

                    // FIX: Added `(window as any)` to support `webkitAudioContext` in Safari and other browsers for compatibility.
                    inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                    // FIX: Added `(window as any)` to support `webkitAudioContext` in Safari and other browsers for compatibility.
                    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                    nextStartTimeRef.current = 0;

                    mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
                    scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);

                    scriptProcessorRef.current.onaudioprocess = (event) => {
                        const inputData = event.inputBuffer.getChannelData(0);
                        const pcmBlob = createBlob(inputData);
                        sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                    };

                    mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                    scriptProcessorRef.current.connect(inputAudioContextRef.current.destination); // Connect to destination to start processing
                    
                    setStatus('connected');
                },
                onmessage: handleMessage,
                onclose: () => {
                    console.log('Session closed.');
                    cleanup();
                },
                onerror: (e) => {
                    console.error('Session error:', e);
                    setError('Ocorreu um erro na conexão. Tente novamente.');
                    cleanup();
                },
            });
            sessionRef.current = await sessionPromise;

        } catch (err) {
            console.error('Failed to start conversation:', err);
            setError('Não foi possível iniciar a conversa. Verifique as permissões do microfone.');
            cleanup();
        }
    }, [cleanup, handleMessage]);

    useEffect(() => {
        return () => cleanup();
    }, [cleanup]);

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col animate-fade-in" style={{height: '70vh'}}>
            <h2 className="text-2xl font-semibold w-full text-center border-b border-gray-700 pb-3 mb-4">Conversa ao Vivo</h2>

            <div className="flex-1 flex flex-col gap-4 overflow-y-auto p-2">
                {transcript.map((item, index) => (
                    <div key={item.id + index} className={`chat-bubble ${item.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-model'}`}>
                        {item.text}
                    </div>
                ))}
                 {transcript.length === 0 && status !== 'connecting' && (
                    <div className="m-auto text-center text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                        <p className="mt-4">Clique em "Iniciar Conversa" para começar.</p>
                    </div>
                 )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700 flex flex-col items-center">
                 {error && <p className="text-red-400 text-sm mb-2 text-center">{error}</p>}

                {status === 'idle' || status === 'error' ? (
                    <button onClick={startConversation} className="font-bold py-3 px-6 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all duration-300">
                        Iniciar Conversa
                    </button>
                ) : status === 'connecting' ? (
                    <button disabled className="font-bold py-3 px-6 rounded-lg bg-gray-600 flex items-center gap-2">
                        <LoadingSpinner /> Conectando...
                    </button>
                ) : (
                    <button onClick={cleanup} className="font-bold py-3 px-6 rounded-lg bg-gradient-to-r from-red-500 to-yellow-500 hover:from-red-600 hover:to-yellow-600 transition-all duration-300">
                        Encerrar Conversa
                    </button>
                )}
            </div>
        </div>
    );
};

export default LiveConversation;