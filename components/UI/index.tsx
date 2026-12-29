"use client";

import { useEffect } from "react";
import { LayoutGroup } from "framer-motion";
import Navigation from "./Navigation";
import OrbitalIndex from "./OrbitalIndex";
import HeroOverlay from "./HeroOverlay";
import HUD from "./HUD";
import CompanyModal from "./CompanyModal";
import { AdminProvider, AdminPanel } from "@/components/Admin";
import { useAppStore } from "@/store/useAppStore";

export default function UIOverlay() {
  const fetchAsteroids = useAppStore((state) => state.fetchAsteroids);

  useEffect(() => {
    fetchAsteroids();
  }, [fetchAsteroids]);

  return (
    <AdminProvider>
      <LayoutGroup>
        <div className="ui-layer absolute inset-0 pointer-events-none">
          <Navigation />
          <OrbitalIndex />
          <HeroOverlay />
          <HUD />
          <CompanyModal />
          <AdminPanel />
        </div>
      </LayoutGroup>
    </AdminProvider>
  );
}
