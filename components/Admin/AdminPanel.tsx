'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAdmin } from './AdminProvider';
import { useAppStore } from '@/store/useAppStore';
import { AsteroidData } from '@/types';
import { countProductImages, normalizeHeroVideo } from '@/lib/media';
import ProjectForm from './ProjectForm';
import CompanySettings from './CompanySettings';

export default function AdminPanel() {
    const { isAdmin, clientIP, authMethod } = useAdmin();
    const asteroids = useAppStore((state) => state.asteroids);
    const refreshAsteroids = useAppStore((state) => state.refreshAsteroids);
    const dataSource = useAppStore((state) => state.dataSource);

    const [isOpen, setIsOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<AsteroidData | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [isCompanySettingsOpen, setIsCompanySettingsOpen] = useState(false);


    const handleDelete = useCallback(async (id: string) => {
        try {
            const response = await fetch(`/api/projects/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setDeleteConfirm(null);
                refreshAsteroids();
            }
        } catch (error) {
            console.error('Failed to delete project:', error);
        }
    }, [refreshAsteroids]);

    const handleFormClose = useCallback(() => {
        setEditingProject(null);
        setIsCreating(false);
        refreshAsteroids();
    }, [refreshAsteroids]);

    if (!isAdmin) return null;

    return (
        <>
            {/* Admin Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed left-4 bottom-20 z-[9999] w-12 h-12 rounded-full bg-gradient-to-br from-redmoon-crimson to-red-800 text-white shadow-lg hover:scale-110 transition-transform flex items-center justify-center pointer-events-auto"
                title="Admin Panel"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
            </button>

            {/* Admin Panel Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        key="admin-panel-drawer"
                        initial={{ opacity: 0, x: -400, pointerEvents: 'none' }}
                        animate={{ opacity: 1, x: 0, pointerEvents: 'auto' }}
                        exit={{ opacity: 0, x: -400, pointerEvents: 'none' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 h-full w-full md:w-[420px] z-[100] glass-panel border-r border-white/10 flex flex-col pointer-events-auto shadow-2xl"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-white/10">
                            <div className="flex justify-between items-center">
                                <h2 className="font-orbitron text-2xl font-bold text-white">Admin Panel</h2>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-orbital-grey hover:text-white transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            </div>
                            <p className="text-xs text-orbital-grey mt-2 font-mono">
                                {authMethod === 'ip' ? `IP: ${clientIP}` : 'PIN authenticated'}
                            </p>

                            {/* Mock Data Warning */}
                            {dataSource === 'static' && (
                                <div className="mt-4 p-3 bg-solar-yellow/10 border border-solar-yellow/30 rounded-lg flex items-start gap-3">
                                    <div className="mt-0.5 text-solar-yellow">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                                            <path d="M12 9v4" />
                                            <path d="M12 17h.01" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs text-solar-yellow font-bold uppercase tracking-wider">Mock Data Active</p>
                                        <p className="text-[10px] text-white/60 mt-1 leading-relaxed">
                                            Firebase is not configured or returned no results. Showing static fallback projects (Nexus, Vertex, etc.).
                                            Check your <code className="bg-white/10 px-1 rounded text-white">.env.local</code> file.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Quick Actions */}
                            <button
                                onClick={() => setIsCompanySettingsOpen(true)}
                                className="mt-6 w-full px-5 py-4 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.08] hover:border-tech-blue/50 hover:shadow-[0_0_20px_rgba(42,157,255,0.15)] transition-all duration-300 flex items-center gap-4 group active:scale-[0.98]"
                            >
                                <div className="w-10 h-10 rounded-xl bg-tech-blue/10 flex items-center justify-center group-hover:bg-tech-blue/20 transition-colors shadow-inner">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tech-blue drop-shadow-[0_0_8px_rgba(42,157,255,0.5)]">
                                        <path d="M3 21h18" />
                                        <path d="M9 8h1" />
                                        <path d="M9 12h1" />
                                        <path d="M9 16h1" />
                                        <path d="M14 8h1" />
                                        <path d="M14 12h1" />
                                        <path d="M14 16h1" />
                                        <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
                                    </svg>
                                </div>
                                <div className="text-left flex-1">
                                    <span className="text-sm text-white font-semibold tracking-wide group-hover:text-tech-blue transition-colors">Company Settings</span>
                                    <p className="text-[11px] text-orbital-grey/80 mt-0.5 font-medium">Legal, contact &amp; branding info</p>
                                </div>
                                <div className="w-6 h-6 rounded-full flex items-center justify-center group-hover:bg-white/10 transition-all">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-orbital-grey group-hover:text-white transition-colors">
                                        <path d="M9 18l6-6-6-6" />
                                    </svg>
                                </div>
                            </button>
                        </div>

                        {/* Project List */}
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-sm font-mono text-orbital-grey uppercase tracking-wider">
                                    Projects ({asteroids.length})
                                </h3>
                                <button
                                    onClick={() => setIsCreating(true)}
                                    className="px-4 py-2 bg-neon-green/20 border border-neon-green text-neon-green text-xs font-mono rounded hover:bg-neon-green/30 transition-colors"
                                >
                                    + Add New
                                </button>
                            </div>

                            <div className="space-y-3">
                                {asteroids.map((project) => (
                                    <div
                                        key={project.id}
                                        className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/20 transition-colors"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-orbitron text-white font-medium truncate">
                                                    {project.name}
                                                </h4>
                                                <p className="text-xs text-orbital-grey mt-1 truncate">
                                                    {project.tagline}
                                                </p>
                                                <div className="mt-2 flex items-center gap-2 flex-wrap">
                                                    <span className={`inline-block px-2 py-0.5 text-[10px] font-mono rounded ${project.status === 'Live' ? 'bg-neon-green/20 text-neon-green' :
                                                        project.status === 'Beta' ? 'bg-solar-yellow/20 text-solar-yellow' :
                                                            'bg-sunset-orange/20 text-sunset-orange'
                                                        }`}>
                                                        {project.status}
                                                    </span>
                                                    {(() => {
                                                        const hasVideo = Boolean(normalizeHeroVideo(project));
                                                        const shotCount = countProductImages(project);
                                                        if (!hasVideo && shotCount === 0) return null;
                                                        const parts: string[] = [];
                                                        if (hasVideo) parts.push('video');
                                                        if (shotCount > 0) parts.push(`${shotCount} ${shotCount === 1 ? 'image' : 'images'}`);
                                                        return (
                                                            <span className="text-[10px] font-mono text-white/45">
                                                                {parts.join(' · ')}
                                                            </span>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-3">
                                                <button
                                                    onClick={() => setEditingProject(project)}
                                                    className="p-2 text-tech-blue hover:bg-tech-blue/20 rounded transition-colors"
                                                    title="Edit"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirm(project.id)}
                                                    className="p-2 text-redmoon-crimson hover:bg-redmoon-crimson/20 rounded transition-colors"
                                                    title="Delete"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M3 6h18" />
                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Delete Confirmation */}
                                        {deleteConfirm === project.id && (
                                            <div className="mt-3 p-3 bg-redmoon-crimson/10 border border-redmoon-crimson/30 rounded">
                                                <p className="text-xs text-redmoon-crimson mb-2">Delete this project?</p>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleDelete(project.id)}
                                                        className="px-3 py-1 bg-redmoon-crimson text-white text-xs rounded"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirm(null)}
                                                        className="px-3 py-1 bg-white/10 text-white text-xs rounded"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Project Form Modal */}
            <AnimatePresence>
                {(editingProject || isCreating) && (
                    <ProjectForm
                        key={editingProject ? `edit-${editingProject.id}` : 'create-project'}
                        project={editingProject}
                        onClose={handleFormClose}
                    />
                )}
            </AnimatePresence>

            {/* Company Settings Modal */}
            <AnimatePresence>
                {isCompanySettingsOpen && (
                    <CompanySettings
                        key="company-settings-modal"
                        onClose={() => setIsCompanySettingsOpen(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
