import { create } from 'zustand';
import { AsteroidData, CompanyInfo } from '@/types';
import { ASTEROIDS } from '@/data/asteroids';
import { DEFAULT_COMPANY_INFO, type CompanySource } from '@/lib/defaultCompany';

export type TsukuyomiPhase =
    | 'idle'
    | 'awakening'
    | 'diving'
    | 'monologue'
    | 'aligning'
    | 'seal'
    | 'waking';

export const TSUKUYOMI_CLICK_TARGET = 5;
export const TSUKUYOMI_CLICK_WINDOW_MS = 8000;

interface AppState {
    // Selection State
    activeAsteroid: string | null; // ID of the currently selected asteroid
    setActiveAsteroid: (id: string | null) => void;

    // Camera Animation State
    isTransitioning: boolean;
    setIsTransitioning: (value: boolean) => void;

    /** True once the first real frame of the scene has been drawn. */
    isSceneReady: boolean;
    setSceneReady: (value: boolean) => void;

    // UI Modal State
    isCompanyModalOpen: boolean;
    setCompanyModalOpen: (value: boolean) => void;

    // Onboarding State
    isOnboardingComplete: boolean;
    setOnboardingComplete: (value: boolean) => void;

    // Data Repository
    asteroids: AsteroidData[];
    isLoading: boolean;
    dataSource: 'static' | 'firestore';
    companyInfo: CompanyInfo;
    companySource: CompanySource;

    // Data Actions
    fetchAsteroids: () => Promise<void>;
    refreshAsteroids: () => Promise<void>;
    setAsteroids: (asteroids: AsteroidData[]) => void;
    setCompanyInfo: (company: CompanyInfo, source?: CompanySource) => void;

    // Animation Triggers
    lastInteractionTime: number;
    triggerPulse: () => void;

    // Infinite Tsukuyomi Easter Egg State
    tsukuyomiClicks: number;
    tsukuyomiLastClickTime: number;
    tsukuyomiPhase: TsukuyomiPhase;
    tsukuyomiPhaseStart: number;
    registerMoonClick: () => void;
    setTsukuyomiPhase: (phase: TsukuyomiPhase) => void;
    decayMoonClicks: () => void;
    wakeFromTsukuyomi: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
    // Initial State
    activeAsteroid: null,
    isTransitioning: false,
    isSceneReady: false,
    isCompanyModalOpen: false,
    isOnboardingComplete: false,
    asteroids: ASTEROIDS, // Load static data as fallback
    isLoading: false,
    dataSource: 'static',
    companyInfo: DEFAULT_COMPANY_INFO,
    companySource: 'static',

    // Animation Triggers
    lastInteractionTime: 0,

    // Infinite Tsukuyomi Easter Egg State
    tsukuyomiClicks: 0,
    tsukuyomiLastClickTime: 0,
    tsukuyomiPhase: 'idle',
    tsukuyomiPhaseStart: 0,

    // Actions
    setActiveAsteroid: (id) => {
        if (get().tsukuyomiPhase !== 'idle' && id !== null) return;
        set({ activeAsteroid: id });
    },
    setIsTransitioning: (value) => set({ isTransitioning: value }),
    setSceneReady: (value) => set({ isSceneReady: value }),
    setCompanyModalOpen: (value) => set({ isCompanyModalOpen: value }),
    setOnboardingComplete: (value) => set({ isOnboardingComplete: value }),
    setAsteroids: (asteroids) => set({ asteroids }),
    setCompanyInfo: (company, source = 'firestore') => set({ companyInfo: company, companySource: source }),
    triggerPulse: () => set({ lastInteractionTime: Date.now() }),

    registerMoonClick: () => {
        const state = get();
        const now = Date.now();
        if (state.tsukuyomiPhase !== 'idle') return;

        const withinWindow =
            state.tsukuyomiLastClickTime > 0 &&
            now - state.tsukuyomiLastClickTime <= TSUKUYOMI_CLICK_WINDOW_MS;
        const nextClicks = withinWindow ? state.tsukuyomiClicks + 1 : 1;

        if (nextClicks >= TSUKUYOMI_CLICK_TARGET) {
            set({
                lastInteractionTime: now,
                tsukuyomiClicks: TSUKUYOMI_CLICK_TARGET,
                tsukuyomiLastClickTime: now,
                tsukuyomiPhase: 'awakening',
                tsukuyomiPhaseStart: now,
                activeAsteroid: null,
                isCompanyModalOpen: false,
            });
        } else {
            set({
                lastInteractionTime: now,
                tsukuyomiClicks: nextClicks,
                tsukuyomiLastClickTime: now,
            });
        }
    },

    setTsukuyomiPhase: (phase) =>
        set({
            tsukuyomiPhase: phase,
            tsukuyomiPhaseStart: Date.now(),
            ...(phase === 'idle' ? { tsukuyomiClicks: 0, tsukuyomiLastClickTime: 0 } : {}),
        }),

    decayMoonClicks: () => {
        const state = get();
        if (state.tsukuyomiPhase !== 'idle' || state.tsukuyomiClicks === 0) return;
        if (Date.now() - state.tsukuyomiLastClickTime > TSUKUYOMI_CLICK_WINDOW_MS) {
            set({ tsukuyomiClicks: 0, tsukuyomiLastClickTime: 0 });
        }
    },

    wakeFromTsukuyomi: () => {
        const state = get();
        if (state.tsukuyomiPhase === 'idle' || state.tsukuyomiPhase === 'waking') return;
        set({
            tsukuyomiPhase: 'waking',
            tsukuyomiPhaseStart: Date.now(),
            tsukuyomiClicks: 0,
            tsukuyomiLastClickTime: 0,
            lastInteractionTime: Date.now(),
        });
    },

    // Fetch asteroids from API
    fetchAsteroids: async () => {
        set({ isLoading: true });
        try {
            const response = await fetch('/api/projects');
            const data = await response.json();

            if (data.projects && data.projects.length > 0) {
                set({
                    asteroids: data.projects,
                    dataSource: data.source || 'firestore',
                    isLoading: false
                });
            } else {
                // Keep static data as fallback
                set({ isLoading: false, dataSource: 'static' });
            }
        } catch (error) {
            console.error('Failed to fetch asteroids:', error);
            // Keep static data on error
            set({ isLoading: false, dataSource: 'static' });
        }
    },

    // Refresh asteroids after CRUD operations
    refreshAsteroids: async () => {
        await get().fetchAsteroids();
    },
}));
