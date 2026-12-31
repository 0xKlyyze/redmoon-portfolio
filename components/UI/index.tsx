"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { LayoutGroup } from "framer-motion";
import Navigation from "./Navigation";
import HeroOverlay from "./HeroOverlay";
import { AdminProvider, useAdmin } from "@/components/Admin/AdminProvider";
import { useAppStore } from "@/store/useAppStore";

// Closed until the visitor clicks something, and they carry the whole lucide icon
// set (icon names come from Firestore), so none of this may delay the scene.
const HUD = dynamic(() => import("./HUD"), { ssr: false });
const CompanyModal = dynamic(() => import("./CompanyModal"), { ssr: false });
const TsukuyomiOverlay = dynamic(() => import("./TsukuyomiOverlay"), { ssr: false });
const AdminPanel = dynamic(() => import("@/components/Admin/AdminPanel"), { ssr: false });

/** Mounts the panels when the browser goes idle after the scene is up, or at once if one is opened first. */
function Panels() {
    const isSceneReady = useAppStore((state) => state.isSceneReady);
    const hasSelection = useAppStore((state) => state.activeAsteroid !== null);
    const isCompanyModalOpen = useAppStore((state) => state.isCompanyModalOpen);
    const hasTsukuyomi = useAppStore(
        (state) => state.tsukuyomiClicks > 0 || state.tsukuyomiPhase !== "idle",
    );
    const fetchAsteroids = useAppStore((state) => state.fetchAsteroids);
    const { isAdmin } = useAdmin();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        if (mounted) return;
        if (hasSelection || isCompanyModalOpen || hasTsukuyomi) {
            setMounted(true);
            return;
        }
        if (!isSceneReady) return;
        if (typeof window.requestIdleCallback !== "function") {
            const timer = setTimeout(() => setMounted(true), 1500); // Safari
            return () => clearTimeout(timer);
        }
        const idle = window.requestIdleCallback(() => setMounted(true), { timeout: 4000 });
        return () => window.cancelIdleCallback(idle);
    }, [mounted, isSceneReady, hasSelection, isCompanyModalOpen, hasTsukuyomi]);

    // The page ships its projects (app/page.tsx). Admins get the live list, since
    // they are about to edit it.
    useEffect(() => {
        if (isAdmin) fetchAsteroids();
    }, [isAdmin, fetchAsteroids]);

    return (
        <>
            {mounted && <HUD />}
            {mounted && <CompanyModal />}
            {mounted && <TsukuyomiOverlay />}
            {isAdmin && <AdminPanel />}
        </>
    );
}

export default function UIOverlay() {
    return (
        <AdminProvider>
            <LayoutGroup>
                <div className="ui-layer absolute inset-0 pointer-events-none">
                    <Navigation />
                    <HeroOverlay />
                    <Panels />
                </div>
            </LayoutGroup>
        </AdminProvider>
    );
}
