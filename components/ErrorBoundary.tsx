"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
    children: ReactNode;
    /** Called once when the subtree crashes. The caller decides what to show. */
    onFallback?: () => void;
}

interface State {
    hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.props.onFallback?.();
    }

    public render() {
        if (this.state.hasError) {
            // Render nothing: the server-rendered page underneath becomes visible.
            return null;
        }

        return this.props.children;
    }
}
