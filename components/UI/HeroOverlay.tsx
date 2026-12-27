"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, LayoutGroup } from "framer-motion";
import Image from "next/image";
import { SCENE_ASSETS } from "@/lib/sceneAssets";

// Phase type for the onboarding experience
type OnboardingPhase = 'atmosphere' | 'reveal' | 'invitation' | 'transitioning' | 'complete';

// LocalStorage key for tracking onboarding completion
const ONBOARDING_COMPLETE_KEY = 'redmoon-onboarding-complete';

// Check if onboarding has been completed before
const hasCompletedOnboarding = (): boolean => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(ONBOARDING_COMPLETE_KEY) === 'true';
};

// Mark onboarding as complete
const markOnboardingComplete = (): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
    }
};

// Typewriter text component
const TypewriterText = ({
    text,
    delay = 0,
    className = "",
}: {
    text: string;
    delay?: number;
    className?: string;
}) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        const timeout = setTimeout(() => {
            let currentIndex = 0;
            const interval = setInterval(() => {
                if (currentIndex <= text.length) {
                    setDisplayedText(text.slice(0, currentIndex));
                    currentIndex++;
                } else {
                    clearInterval(interval);
                }
            }, 50);
            return () => clearInterval(interval);
        }, delay * 1000);

        return () => clearTimeout(timeout);
    }, [text, delay]);

    return (
        <span className={className}>
            {displayedText}
            <motion.span
                className="inline-block w-0.5 h-[1em] bg-redmoon-crimson/60 ml-0.5 align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                style={{ display: displayedText.length < text.length ? 'inline-block' : 'none' }}
            />
        </span>
    );
};

export default function HeroOverlay() {
    const [phase, setPhase] = useState<OnboardingPhase>('atmosphere');
    const [shouldShow, setShouldShow] = useState(true);
    const logoRef = useRef<HTMLDivElement>(null);

    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const setOnboardingComplete = useAppStore((state) => state.setOnboardingComplete);

    // Mouse position for parallax effect - MUST be called unconditionally
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { damping: 20, stiffness: 80 };
    const parallaxX = useSpring(useTransform(mouseX, [-500, 500], [-50, 50]), springConfig);
    const parallaxY = useSpring(useTransform(mouseY, [-500, 500], [-50, 50]), springConfig);

    // Pre-compute all transforms - hooks must be called unconditionally
    const contentParallaxX = useTransform(parallaxX, v => v * 0.25);
    const contentParallaxY = useTransform(parallaxY, v => v * 0.25);

    // Check if user has completed onboarding before
    useEffect(() => {
        if (hasCompletedOnboarding()) {
            setPhase('complete');
            setShouldShow(false);
            setOnboardingComplete(true);
        }
    }, [setOnboardingComplete]);

    // Auto-dismiss when asteroid is selected
    useEffect(() => {
        if (activeAsteroid && phase !== 'complete' && phase !== 'transitioning') {
            handleComplete();
        }
    }, [activeAsteroid, phase]);

    // Phase progression with balanced timing
    useEffect(() => {
        if (phase === 'complete' || phase === 'transitioning') return;

        const timings: Record<OnboardingPhase, number> = {
            'atmosphere': 1200,  // the scene on its own, before any text
            'reveal': 2500,      // 2.5s for logo reveal
            'invitation': 0,     // Stay until user action
            'transitioning': 0,
            'complete': 0,
        };

        const timing = timings[phase];
        if (timing > 0) {
            const timer = setTimeout(() => {
                if (phase === 'atmosphere') setPhase('reveal');
                else if (phase === 'reveal') setPhase('invitation');
            }, timing);
            return () => clearTimeout(timer);
        }
    }, [phase]);

    // Handle mouse move for parallax
    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        mouseX.set(e.clientX - centerX);
        mouseY.set(e.clientY - centerY);
    }, [mouseX, mouseY]);

    // Handle completion with logo transition
    const handleComplete = useCallback(() => {
        markOnboardingComplete();
        setPhase('transitioning');

        // Signal navigation to start its animation after a brief moment
        // This creates the seamless handoff for the layoutId animation
        setTimeout(() => {
            setOnboardingComplete(true);
        }, 100);

        // Complete the transition after logo animation finishes
        setTimeout(() => {
            setPhase('complete');
            setShouldShow(false);
        }, 1200);
    }, [setOnboardingComplete]);

    // Don't render if complete - but hooks are already called above
    if (!shouldShow) return null;

    // Determine if logo should be shown in onboarding
    const showLogoInOnboarding = phase !== 'atmosphere' && phase !== 'complete';

    return (
        <AnimatePresence>
            {phase !== 'complete' && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    onMouseMove={handleMouseMove}
                    className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
                >
                    {/* Scrim: the scene stays visible, the text stays readable */}
                    <motion.div
                        className="absolute inset-0"
                        style={{ background: "radial-gradient(ellipse at center, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.6) 45%, rgba(10,10,10,0.15) 100%)" }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: phase === 'reveal' || phase === 'invitation' ? 1 : 0 }}
                        transition={{ duration: 0.8 }}
                    />

                    {/* Central content */}
                    <motion.div
                        className="relative z-10 text-center max-w-2xl mx-auto px-6"
                        style={{ x: contentParallaxX, y: contentParallaxY }}
                    >
                        {/* Logo reveal (Phase 2+) with layoutId for shared element transition */}
                        <AnimatePresence mode="wait">
                            {showLogoInOnboarding && (
                                <motion.div
                                    ref={logoRef}
                                    layoutId="redmoon-logo"
                                    initial={{ opacity: 0, scale: 0.8, filter: 'blur(20px)' }}
                                    animate={{
                                        opacity: phase === 'transitioning' ? 0 : 1,
                                        scale: 1,
                                        filter: 'blur(0px)',
                                    }}
                                    exit={{ opacity: 0 }}
                                    transition={{
                                        duration: 0.8,
                                        ease: [0.16, 1, 0.3, 1],
                                        layout: { duration: 1, ease: [0.16, 1, 0.3, 1] }
                                    }}
                                    className="mb-8"
                                >
                                    <motion.div
                                        className="relative h-16 sm:h-20 md:h-24 mx-auto mb-6"
                                        layout
                                    >
                                        <Image
                                            src={SCENE_ASSETS.logo}
                                                crossOrigin="anonymous"
                                            alt="Redmoon"
                                            width={400}
                                            height={100}
                                            className="h-full w-auto mx-auto object-contain drop-shadow-[0_0_30px_rgba(255,42,42,0.7)]"
                                            priority
                                        />
                                    </motion.div>

                                    {/* Tagline with typewriter effect - hidden during transition */}
                                    {phase !== 'transitioning' && (
                                        <motion.p
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ delay: 0.5, duration: 0.5 }}
                                            className="text-[10px] sm:text-xs font-mono tracking-[0.3em] text-orbital-grey/80 uppercase"
                                        >
                                            <TypewriterText text="Designing software for people and agents" delay={0.8} />
                                        </motion.p>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Invitation content (Phase 3) */}
                        <AnimatePresence>
                            {phase === 'invitation' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                >
                                    {/* Main headline */}
                                    <motion.h2
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2, duration: 0.6 }}
                                        className="font-orbitron text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
                                    >
                                        Explore Our
                                        <motion.span
                                            className="block bg-clip-text text-transparent bg-gradient-to-r from-redmoon-crimson via-redmoon-glow to-redmoon-crimson"
                                            animate={{
                                                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                                            }}
                                            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                                            style={{ backgroundSize: '200% 200%' }}
                                        >
                                            Universe
                                        </motion.span>
                                    </motion.h2>

                                    {/* Subheadline */}
                                    <motion.p
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4, duration: 0.6 }}
                                        className="text-sm md:text-lg text-white/60 font-light mb-10 max-w-md mx-auto leading-relaxed"
                                    >
                                        Discover our ecosystem of innovative applications orbiting around our vision.
                                    </motion.p>

                                    {/* CTA Button */}
                                    <motion.button
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.6, duration: 0.6 }}
                                        onClick={handleComplete}
                                        className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl overflow-hidden"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {/* Glow effect */}
                                        <motion.div
                                            className="absolute inset-0 rounded-2xl"
                                            style={{
                                                background: 'radial-gradient(circle at center, rgba(255,42,42,0.3) 0%, transparent 70%)',
                                            }}
                                            animate={{
                                                opacity: [0.5, 0.8, 0.5],
                                                scale: [1, 1.1, 1],
                                            }}
                                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                        />

                                        {/* Glass background */}
                                        <div className="absolute inset-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl group-hover:bg-white/10 group-hover:border-white/20 transition-all duration-500" />

                                        {/* Shimmer effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 rounded-2xl" />

                                        {/* Text */}
                                        <span className="relative font-orbitron text-sm tracking-widest text-white/90 group-hover:text-white transition-colors">
                                            BEGIN EXPLORATION
                                        </span>

                                        {/* Animated arrow */}
                                        <motion.span
                                            className="relative"
                                            animate={{ x: [0, 5, 0] }}
                                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                        >
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-white/60 group-hover:text-white transition-colors">
                                                <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </motion.span>
                                    </motion.button>

                                    {/* Hint text */}
                                    <motion.p
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 1.2, duration: 0.6 }}
                                        className="text-[9px] md:text-[10px] font-mono text-orbital-grey/40 mt-8 tracking-wider"
                                    >
                                        <span className="hidden sm:inline">CLICK ANY ORBITING APP TO LEARN MORE</span>
                                        <span className="sm:hidden">TAP ANY ORBITING APP TO LEARN MORE</span>
                                    </motion.p>

                                    {/* Skip button for power users */}
                                    <motion.button
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.4 }}
                                        transition={{ delay: 2, duration: 0.5 }}
                                        onClick={handleComplete}
                                        className="mt-6 text-[9px] font-mono text-orbital-grey/30 hover:text-orbital-grey/60 transition-colors tracking-wider"
                                    >
                                        SKIP INTRO
                                    </motion.button>

                                    {/* Text version of the site, for readers and assistive tech */}
                                    <motion.a
                                        href="/?view=text"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.6 }}
                                        transition={{ delay: 2.2, duration: 0.5 }}
                                        className="mt-3 block text-[9px] font-mono text-orbital-grey/50 hover:text-orbital-grey transition-colors tracking-wider underline underline-offset-4"
                                    >
                                        READ AS TEXT INSTEAD
                                    </motion.a>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* Corner decorative elements */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: phase === 'invitation' ? 0.3 : 0 }}
                        transition={{ delay: 1, duration: 1 }}
                        className="absolute bottom-8 left-8 hidden lg:flex flex-col gap-1.5"
                    >
                        {[...Array(4)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="w-6 h-[1px] bg-gradient-to-r from-white/30 to-transparent"
                                animate={{ opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                            />
                        ))}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: phase === 'invitation' ? 0.3 : 0 }}
                        transition={{ delay: 1, duration: 1 }}
                        className="absolute bottom-8 right-8 hidden lg:flex flex-col gap-1.5 items-end"
                    >
                        {[...Array(4)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="w-6 h-[1px] bg-gradient-to-l from-white/30 to-transparent"
                                animate={{ opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 2, delay: i * 0.2 + 0.5, repeat: Infinity }}
                            />
                        ))}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}