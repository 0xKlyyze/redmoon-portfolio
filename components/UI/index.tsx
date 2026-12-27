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
const AdminPanel = dynamic(() => import("@/components/Admin/AdminPanel"), { ssr: false });

/** Mounts the panels when the browser goes idle after the scene is up, or at once if one is opened first. */
function Panels() {
    const isSceneReady = useAppStore((state) => state.isSceneReady);
    const hasSelection = useAppStore((state) => state.activeAsteroid !== null);
    const isCompanyModalOpen = useAppStore((state) => state.isCompanyModalOpen);
    const { isAdmin } = useAdmin();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        if (mounted) return;
        if (hasSelection || isCompanyModalOpen) {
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
    }, [mounted, isSceneReady, hasSelection, isCompanyModalOpen]);

    return (
        <>
            {mounted && <HUD />}
            {mounted && <CompanyModal />}
            {isAdmin && <AdminPanel />}
        </>
    );
}

export default function UIOverlay() {
    const fetchAsteroids = useAppStore((state) => state.fetchAsteroids);

    // Fetch asteroids from API on mount ()
    useEffect(() => {
        fetchAsteroids();
    }, [fetchAsteroids]);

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
