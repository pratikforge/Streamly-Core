import { create } from "zustand";
import { AlertNotification, CreatorProfile } from "@/types";

interface StreamlyState {
  // Alert Notification State
  currentAlert: AlertNotification | null;
  isSimulating: boolean;
  triggerDemoAlert: (alert?: Partial<AlertNotification>) => void;
  clearAlert: () => void;

  // Active Creator Session
  currentCreator: CreatorProfile | null;
  setCurrentCreator: (creator: CreatorProfile | null) => void;

  // Savings Calculator State
  monthlyDonationVolume: number;
  setMonthlyDonationVolume: (val: number) => void;
}

export const useStreamlyStore = create<StreamlyState>((set) => ({
  // Zero-Fake Invariant: No initial demo alert pre-seeded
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

  currentCreator: {
    id: "creator-session",
    slug: "streamer",
    displayName: "Verified Streamer",
    avatarUrl: "/images/creators/casetoo.jpg",
    bio: "Broadcast gaming highlights, live gameplay, and interactive community streaming.",
    platform: "YOUTUBE",
    upiId: "streamer@upi",
    plan: "pro",
    verified: true,
    overlayToken: "strm_live_verified",
    goal: {
      title: "Active Stream Milestone Goal",
      currentINR: 0,
      targetINR: 100000,
      active: true,
    },
  },
  setCurrentCreator: (creator) => set({ currentCreator: creator }),

  monthlyDonationVolume: 0,
  setMonthlyDonationVolume: (val) => set({ monthlyDonationVolume: val }),
}));
