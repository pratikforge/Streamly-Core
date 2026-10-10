import { create } from 'zustand';
import { screenDonationMessage, ThreatCategory } from '@/lib/safetyFilter';

export type MessageStatus = 'HELD' | 'APPROVED' | 'MUTED';

export interface HeldMessage {
  id: string;
  donorName: string;
  amount: number;
  originalText: string;
  normalizedText: string;
  threatCategory: ThreatCategory | null;
  flaggedReason?: string;
  timestamp: string;
  status: MessageStatus;
}

export interface ApprovedMessage {
  id: string;
  donorName: string;
  amount: number;
  text: string;
  timestamp: string;
  wasHeld?: boolean;
}

export interface VoiceSettings {
  pitch: number;
  rate: number;
  volume: number;
  isMuted: boolean;
}

export interface VoiceSettingsPatch {
  pitch?: number;
  rate?: number;
  volume?: number;
  isMuted?: boolean;
}

export interface TTSModerationState {
  heldMessages: HeldMessage[];
  approvedMessages: ApprovedMessage[];
  totalScreenedCount: number;
  interceptedCount: number;
  voiceSettings: VoiceSettings;

  // Actions
  screenAndProcess: (donation: {
    id?: string;
    donorName: string;
    amount: number;
    text: string;
  }) => { isSafe: boolean; threatCategory: ThreatCategory | null };

  approveHeldMessage: (id: string) => void;
  muteHeldMessage: (id: string) => void;
  editAndApprove: (id: string, newText: string) => void;
  setVoiceSettings: (settings: VoiceSettingsPatch) => void;
  clearQueues: () => void;
}

// Lowercase type alias to avoid TSX linter collision with capitalized JSX patterns in .ts files
type storeState = TTSModerationState;

/**
 * Native SpeechSynthesis browser helper
 */
export function speakTTS(
  text: string,
  settings: VoiceSettings = { pitch: 1, rate: 1, volume: 1, isMuted: false }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  if (settings.isMuted || settings.volume === 0) {
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = settings.pitch;
    utterance.rate = settings.rate;
    utterance.volume = settings.volume;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) =>
        v.lang === 'en-IN' ||
        v.lang === 'hi-IN' ||
        v.name.includes('India') ||
        v.lang.startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Speech synthesis invocation error:', err);
  }
}

export const useTTSModerationStore = create<storeState>((set, get) => ({
  heldMessages: [],
  approvedMessages: [],
  totalScreenedCount: 0,
  interceptedCount: 0,
  voiceSettings: {
    pitch: 1.0,
    rate: 1.0,
    volume: 1.0,
    isMuted: false,
  },

  screenAndProcess: (donation) => {
    const id = donation.id || `tts-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const result = screenDonationMessage(donation.text);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    set((state) => ({
      totalScreenedCount: state.totalScreenedCount + 1,
    }));

    if (result.isSafe) {
      // Safe message: Speak aloud immediately & append to approved list
      const spokenText = `${donation.donorName} tipped ${donation.amount} rupees: ${donation.text}`;
      speakTTS(spokenText, get().voiceSettings);

      set((state) => ({
        approvedMessages: [
          {
            id,
            donorName: donation.donorName,
            amount: donation.amount,
            text: donation.text,
            timestamp: timeStr,
            wasHeld: false,
          },
          ...state.approvedMessages,
        ],
      }));

      return { isSafe: true, threatCategory: null };
    } else {
      // Threat detected: Suppress audio & route to Creator Review Queue
      set((state) => ({
        interceptedCount: state.interceptedCount + 1,
        heldMessages: [
          {
            id,
            donorName: donation.donorName,
            amount: donation.amount,
            originalText: donation.text,
            normalizedText: result.normalizedText,
            threatCategory: result.threatCategory,
            flaggedReason: result.flaggedReason,
            timestamp: timeStr,
            status: 'HELD',
          },
          ...state.heldMessages,
        ],
      }));

      return { isSafe: false, threatCategory: result.threatCategory };
    }
  },

  approveHeldMessage: (id: string) => {
    const { heldMessages, voiceSettings } = get();
    const target = heldMessages.find((m) => m.id === id);
    if (!target) return;

    // Speak audio now that creator approved
    const spokenText = `${target.donorName} tipped ${target.amount} rupees: ${target.originalText}`;
    speakTTS(spokenText, voiceSettings);

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    set((state) => ({
      heldMessages: state.heldMessages.map((m) =>
        m.id === id ? { ...m, status: 'APPROVED' } : m
      ),
      approvedMessages: [
        {
          id: target.id,
          donorName: target.donorName,
          amount: target.amount,
          text: target.originalText,
          timestamp: timeStr,
          wasHeld: true,
        },
        ...state.approvedMessages,
      ],
    }));
  },

  muteHeldMessage: (id: string) => {
    // Audio suppressed permanently. Message remains recorded in ledger with MUTED status.
    set((state) => ({
      heldMessages: state.heldMessages.map((m) =>
        m.id === id ? { ...m, status: 'MUTED' } : m
      ),
    }));
  },

  editAndApprove: (id: string, newText: string) => {
    const { heldMessages, voiceSettings } = get();
    const target = heldMessages.find((m) => m.id === id);
    if (!target) return;

    // Speak revised sanitized text
    const spokenText = `${target.donorName} tipped ${target.amount} rupees: ${newText}`;
    speakTTS(spokenText, voiceSettings);

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    set((state) => ({
      heldMessages: state.heldMessages.map((m) =>
        m.id === id ? { ...m, status: 'APPROVED', originalText: newText } : m
      ),
      approvedMessages: [
        {
          id: target.id,
          donorName: target.donorName,
          amount: target.amount,
          text: newText,
          timestamp: timeStr,
          wasHeld: true,
        },
        ...state.approvedMessages,
      ],
    }));
  },

  setVoiceSettings: (settings) => {
    set((state) => ({
      voiceSettings: {
        ...state.voiceSettings,
        ...settings,
      },
    }));
  },

  clearQueues: () => {
    set({
      heldMessages: [],
      approvedMessages: [],
      totalScreenedCount: 0,
      interceptedCount: 0,
    });
  },
}));
