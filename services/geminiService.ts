
// FIX: Replaced non-existent types LiveSession and GenerativeContentBlob with Blob, and will define LiveSession below.
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import type { VoiceName, Style, Accent } from '../types';
import { PITCH_MAP, SPEED_MAP, VOICES, CARTOON_VOICES } from '../constants';

// The Blob type required by the Live API is not exported, so we define it here.
export interface Blob {
    data: string;
    mimeType: string;
}

// FIX: Moved ai instance to top for type inference and removed from later in the file.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// FIX: Added type definition for LiveSession since it's not exported from the library.
export type LiveSession = Awaited<ReturnType<typeof ai.live.connect>>;

// Helper to decode base64 string to Uint8Array
// FIX: Exported the 'decode' function to make it accessible to other modules.
export function decode(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// New encode function for Live API
export function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

// New audio data decoder for raw PCM from Live API
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// New createBlob function for sending audio to Live API
// FIX: Changed return type from GenerativeContentBlob to Blob.
export function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = Math.max(-32768, Math.min(32767, data[i] * 32768));
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}


// Helper to create a WAV file blob from raw PCM data (for TTS)
function createWavBlob(pcmData: Uint8Array, sampleRate: number, numChannels: number, bitsPerSample: number): globalThis.Blob {
    const dataInt16 = new Int16Array(pcmData.buffer);
    const dataSize = dataInt16.length * (bitsPerSample / 8);
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // RIFF header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, 'WAVE');
    
    // fmt sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    view.setUint32(28, byteRate, true);
    const blockAlign = numChannels * (bitsPerSample / 8);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    
    // data sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);

    // Write PCM data
    for (let i = 0; i < dataInt16.length; i++) {
        view.setInt16(44 + i * 2, dataInt16[i], true);
    }

    return new Blob([view], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

const blobToDataUrl = (blob: globalThis.Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

export const generateSpeech = async (
    text: string,
    voiceValue: VoiceName,
    pitch: number,
    speed: number,
    style: Style,
    accent: Accent
): Promise<string> => {
    if (!text.trim()) {
        throw new Error("Por favor, insira algum texto para gerar a fala.");
    }

    let apiVoiceName: VoiceName = 'Sadachbia'; // Voz padrão e versátil
    let voicePromptPrefix = '';

    const baseVoice = VOICES.find(v => v.value === voiceValue);
    const cartoonVoice = CARTOON_VOICES.find(v => v.value === voiceValue);

    if (baseVoice) {
        apiVoiceName = baseVoice.value as VoiceName;
    } else if (cartoonVoice) {
        voicePromptPrefix = cartoonVoice.promptPrefix!;
        apiVoiceName = 'Sadachbia'; 
    }

    const promptParts = [];
    if (voicePromptPrefix) promptParts.push(voicePromptPrefix);
    if (style !== 'neutro') promptParts.push(`em um tom ${style}`);

    const pitchInstruction = PITCH_MAP[pitch]?.promptValue;
    if (pitchInstruction) promptParts.push(pitchInstruction);
    
    const speedInstruction = SPEED_MAP[speed]?.promptValue;
    if (speedInstruction) promptParts.push(speedInstruction);
    
    if (accent !== 'nenhum' && !cartoonVoice) {
        const accentText = accent.replace('-', ' ');
        promptParts.push(`com sotaque ${accentText}`);
    }
    
    const instructions = promptParts.join(', ');
    const prompt = instructions.trim() ? `Fale ${instructions}: "${text}"` : text;
    
    const model = 'gemini-2.5-flash-preview-tts';
    
    const response = await ai.models.generateContent({
        model: model,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: apiVoiceName as string },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
        throw new Error("Nenhum dado de áudio recebido da API.");
    }

    const pcmData = decode(base64Audio);
    const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
    const audioDataUrl = await blobToDataUrl(wavBlob);

    return audioDataUrl;
};

// New function for Live API connection
// FIX: Corrected callback property names to be all lowercase as expected by the SDK.
export const connectToLiveSession = async (
  callbacks: {
    onmessage: (message: LiveServerMessage) => void;
    onerror: (error: ErrorEvent) => void;
    onclose: (event: CloseEvent) => void;
    onopen: () => void;
  }
): Promise<LiveSession> => {
    // Re-initialize for each session
    const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    const sessionPromise = freshAi.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: callbacks,
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: 'Você é um assistente de IA amigável e prestativo. Seja conciso em suas respostas.',
        },
    });

    return sessionPromise;
}