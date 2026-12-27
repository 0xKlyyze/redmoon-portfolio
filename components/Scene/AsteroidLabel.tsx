"use client";

import { Html } from "@react-three/drei";

interface AsteroidLabelProps {
    name: string;
    logo: string;
    color: string;
    size: number;
    isHovered: boolean;
    isSelected: boolean;
    onSelect: () => void;
    onHoverStart: () => void;
    onHoverEnd: () => void;
}

/** Clickable logo and name, floating on the moon side of the asteroid. */
export default function AsteroidLabel({
    name,
    logo,
    color,
    size,
    isHovered,
    isSelected,
    onSelect,
    onHoverStart,
    onHoverEnd,
}: AsteroidLabelProps) {
    return (
        <Html
            position={[-size * 4.5, 0, 0]}
            center
            style={{
                pointerEvents: "auto",
                userSelect: "none",
            }}
        >
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect();
                }}
                onMouseEnter={onHoverStart}
                onMouseLeave={onHoverEnd}
                style={{
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 12px",
                    background: `linear-gradient(135deg, 
                        rgba(10, 10, 15, 0.85) 0%, 
                        rgba(20, 20, 30, 0.75) 100%)`,
                    borderRadius: "8px",
                    border: `1px solid ${color}40`,
                    boxShadow: `
                        0 0 20px ${color}30,
                        0 4px 12px rgba(0, 0, 0, 0.4),
                        inset 0 1px 0 rgba(255, 255, 255, 0.05)
                    `,
                    backdropFilter: "blur(8px)",
                    transform: isHovered || isSelected ? "scale(1.1)" : "scale(1)",
                    opacity: isSelected ? 1 : isHovered ? 0.95 : 0.8,
                    transition: "all 0.3s ease-out",
                    whiteSpace: "nowrap",
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "4px",
                        background: `${color}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: `0 0 8px ${color}40`,
                    }}
                >
                    <img
                        src={logo}
                        alt={name}
                        style={{
                            width: "18px",
                            height: "18px",
                            filter: `drop-shadow(0 0 4px ${color})`,
                        }}
                    />
                </div>

                {/* App Name */}
                <span
                    style={{
                        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
                        fontSize: "13px",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        color: "#ffffff",
                        textShadow: `0 0 10px ${color}80`,
                    }}
                >
                    {name}
                </span>
            </div>
        </Html>
    );
}
