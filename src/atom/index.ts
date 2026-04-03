import { atom } from "jotai";

export const userAtom = atom<{
  id: string;
  username: string | null;
} | null>(null);

import { type FlexPriceEvent } from "@/types/usage";
import { PaymentPlan } from "@/types/payment";

export const isStreamingAtom = atom<boolean>(false);
export const uploadedFileAtom = atom<File | null>(null);

export const currentPlanAtom = atom<PaymentPlan | null>(null);
export const flexpriceAtom = atom<FlexPriceEvent[]>([]);
export const subscriptionPlanAtom = atom<string | null>(null); // Stores billing period (MONTHLY/YEARLY)
export const subscriptionTierAtom = atom<string | null>(null); // Stores subscription tier (BASE/PRO/ENTERPRISE)
export const availableCreditsAtom = atom(0);
export const creditUsageAtom = atom(0);

export const selectedImageSnippetAtom = atom<string | null>(null);

export const cookieAtom = atom<boolean>(false);
export const loadingScreenAtom = atom(false);

// Signal to reset course stream when navigating to home from sidebar
export const resetCourseStreamAtom = atom<number>(0);

// Signal that a course session is active (used by layout to hide TopNavbar before URL updates)
export const isCourseActiveAtom = atom<boolean>(false);
