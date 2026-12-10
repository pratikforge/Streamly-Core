import { create } from "zustand";
import { AlertNotification, CreatorProfile } from "@/types";
import {
  DEFAULT_STUDIO_CREATOR,
  getStudioProfileBySlug,
} from "@/lib/creatorProfiles";

interface StreamlyState {
  // Alert Notification State
  currentAlert: AlertNotification | null;
  isSimulating: boolean;
  triggerDemoAlert: (alert?: Partial<AlertNotification>) => void;
  clearAlert: () => void;

  // Active Creator Session
  currentCreator: CreatorProfile | null;
  studioToken: string;
  setCurrentCreator: (creator: CreatorProfile | null) => void;
  setStudioToken: (token: string) => void;
  switchCreatorProfile: (slug: string) => void;

  // Savings Calculator State
  monthlyDonationVolume: number;
  setMonthlyDonationVolume: (val: number) => void;
}

export const useStreamlyStore = create<StreamlyState>((set) => ({
  currentAlert: null,
  isSimulating: false,

  triggerDemoAlert: (customAlert) => {
    if (!customAlert) return;

    set({
      isSimulating: true,
      currentAlert: {
        id: "alert-" + Date.now(),
        tipperName: customAlert.tipperName || "Anonymous Supporter",
        amount: customAlert.amount || 0,
        message: customAlert.message || "Thank you for the stream support!",
        timestamp: "Just now",
        gifUrl: customAlert.gifUrl || "/images/alerts/throwing-money.gif",
        audioVoice: "Hinglish Pro TTS Active",
      },
    });

    setTimeout(() => {
      set({ isSimulating: false });
    }, 4500);
  },
  clearAlert: () => set({ currentAlert: null }),

  currentCreator: DEFAULT_STUDIO_CREATOR,
  studioToken: DEFAULT_STUDIO_CREATOR.studioToken,
  setCurrentCreator: (creator) => set({ currentCreator: creator }),
  setStudioToken: (token) => set({ studioToken: token }),
  switchCreatorProfile: (slug) => {
    const matched = getStudioProfileBySlug(slug);
    if (!matched) return;
    set({
      currentCreator: matched,
      studioToken: matched.studioToken,
    });
  },

  monthlyDonationVolume: 0,
  setMonthlyDonationVolume: (val) => set({ monthlyDonationVolume: val }),
}));
