"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { LayoutGroup } from "framer-motion";
import Navigation from "./Navigation";
import HeroOverlay from "./HeroOverlay";
import CompanyModal from "./CompanyModal";
import { AdminProvider, useAdmin } from "@/components/Admin/AdminProvider";
import { useAppStore } from "@/store/useAppStore";

// Closed until the visitor clicks something, and HUD/Admin carry large chunks
// (lucide icon set / editor UI), so none of these may delay the scene.
// CompanyModal is statically imported (~3.8 KB brotli) for instant About reveal.
const HUD = dynamic(() => import("./HUD"), { ssr: false });
const TsukuyomiOverlay = dynamic(() => import("./TsukuyomiOverlay"), { ssr: false });
const AdminPanel = dynamic(() => import("@/components/Admin/AdminPanel"), { ssr: false });

/** Mounts deferred panels when the browser goes idle after the scene is up, or at once if one is opened first. */
function Panels() {
    const isSceneReady = useAppStore((state) => state.isSceneReady);
    const hasSelection = useAppStore((state) => state.activeAsteroid !== null);
    const hasTsukuyomi = useAppStore(
        (state) => state.tsukuyomiClicks > 0 || state.tsukuyomiPhase !== "idle",
    );
    const fetchAsteroids = useAppStore((state) => state.fetchAsteroids);
    const { isAdmin } = useAdmin();
    const [hudMounted, setHudMounted] = useState(false);
    const [tsukuyomiMounted, setTsukuyomiMounted] = useState(false);

    useEffect(() => {
        if (hasSelection && !hudMounted) setHudMounted(true);
    }, [hasSelection, hudMounted]);

    useEffect(() => {
        if (hasTsukuyomi && !tsukuyomiMounted) setTsukuyomiMounted(true);
    }, [hasTsukuyomi, tsukuyomiMounted]);

    useEffect(() => {
        if (hudMounted && tsukuyomiMounted) return;
        if (!isSceneReady) return;
        const mountAll = () => {
            setHudMounted(true);
            setTsukuyomiMounted(true);
        };
        if (typeof window.requestIdleCallback !== "function") {
            const timer = setTimeout(mountAll, 1500); // Safari
            return () => clearTimeout(timer);
        }
        const idle = window.requestIdleCallback(mountAll, { timeout: 4000 });
        return () => window.cancelIdleCallback(idle);
    }, [hudMounted, tsukuyomiMounted, isSceneReady]);

    // The page ships its projects (app/page.tsx). Admins get the live list, since
    // they are about to edit it.
    useEffect(() => {
        if (isAdmin) fetchAsteroids();
    }, [isAdmin, fetchAsteroids]);

    return (
        <>
            {hudMounted && <HUD />}
            {tsukuyomiMounted && <TsukuyomiOverlay />}
            {isAdmin && <AdminPanel />}
        </>
    );
}

export default function UIOverlay() {
    return (
        <AdminProvider>
            <div className="ui-layer absolute inset-0 pointer-events-none">
                <LayoutGroup id="orbital-shell">
                    <Navigation />
                    <HeroOverlay />
                    <Panels />
                </LayoutGroup>
                <CompanyModal />
            </div>
        </AdminProvider>
    );
}
