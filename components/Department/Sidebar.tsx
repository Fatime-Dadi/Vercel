"use client"

import {
    Home,
    Users,
    FileText,
    Workflow,
    BarChart3,
    Shield,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { signOut } from "next-auth/react";

const menuSections = [
    {
        title: "Overview",
        items: [
            { title: "Dashboard", url: "/Department", icon: Home },
            { title: "Assigned Documents", url: "/Department/assigned-documents", icon: Users },
            { title: "Document Review & Action", url: "/Department/outgoing-document", icon: FileText },
            { title: "Workflow Tasks", url: "/Department/workflow-tasks", icon: Workflow },
            { title: "Tracking & History", url: "/Department/tracking", icon: BarChart3 },
            { title: "Report", url: "/Department/reports", icon: BarChart3 },
        ]
    },
    {
        title: "System",
        items: [
            { title: "Settings", url: "/Department/settings", icon: Settings },
        ]
    }
];

type ConfirmDialogProps = {
    open: boolean;
    setOpen: (open: boolean) => void;
    confirmFunc: () => void;
};

function ConfirmDialog({ open, setOpen, confirmFunc }: ConfirmDialogProps) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] px-4">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
                <div className="p-6">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <LogOut className="w-6 h-6 text-red-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Confirm Logout</h3>
                    <p className="text-gray-600 text-center text-sm leading-relaxed mb-6">
                        Are you sure you want to logout? You will need to sign in again to access the dashboard.
                    </p>
                    <div className="flex gap-3">
                        <button
                            className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-all shadow-lg shadow-red-600/30"
                            onClick={() => { confirmFunc(); setOpen(false); }}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Sidebar() {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
    const pathname = usePathname();

    const performLogout = () => {
        localStorage.clear();
        signOut({ callbackUrl: "/auth" });
    };

    const sidebarWidth = isCollapsed ? 'w-[72px]' : 'w-[260px]';

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="lg:hidden fixed top-4 left-4 z-[9999] p-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-700 shadow-lg transition-all"
                aria-label="Toggle Menu"
            >
                {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Mobile overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[998]"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed top-0 left-0 h-screen ${sidebarWidth}
                bg-gradient-to-b from-gray-800 to-gray-900
                transition-all duration-300 ease-in-out
                ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
                z-[999]
                flex flex-col
                shadow-2xl
                overflow-hidden
            `}>

                {/* Header */}
                <div className="px-4 py-6 border-b border-gray-700/50 flex items-center justify-between min-h-[88px]">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="relative shrink-0 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden">
                            <Image
                                src="/dgit-logo.jpg"
                                alt="Logo"
                                width={40}
                                height={40}
                                className="object-cover"
                            />
                        </div>
                        {!isCollapsed && (
                            <div className="overflow-hidden whitespace-nowrap">
                                <h2 className="text-white font-bold text-base leading-tight">Department Portal</h2>
                            </div>
                        )}
                    </div>

                    {/* Collapse toggle — desktop only */}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="hidden lg:flex shrink-0 items-center justify-center w-7 h-7 rounded-md bg-gray-700/60 hover:bg-gray-600 text-gray-300 hover:text-white transition-all"
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    {menuSections.map((section, sectionIndex) => (
                        <div key={section.title} className={sectionIndex > 0 ? 'mt-6' : ''}>

                            {/* Section label — hidden when collapsed */}
                            {!isCollapsed && (
                                <div className="px-2 mb-2">
                                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                        {section.title}
                                    </h3>
                                </div>
                            )}

                            {/* Divider line when collapsed */}
                            {isCollapsed && sectionIndex > 0 && (
                                <div className="border-t border-gray-700/50 mb-4" />
                            )}

                            <ul className="space-y-1">
                                {section.items.map((item) => {
                                    const isActive = pathname === item.url;
                                    return (
                                        <li key={item.title}>
                                            {/* Tooltip wrapper when collapsed */}
                                            <div className="relative group/tooltip">
                                                <Link
                                                    href={item.url}
                                                    className={`
                                                        flex items-center gap-3 rounded-lg text-sm font-medium transition-all
                                                        ${isCollapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'}
                                                        ${isActive
                                                            ? 'bg-gray-700 text-white shadow-lg shadow-gray-900/50'
                                                            : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                                                        }
                                                    `}
                                                    onClick={() => setIsMobileOpen(false)}
                                                >
                                                    <item.icon
                                                        size={18}
                                                        className={`shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}
                                                    />
                                                    {!isCollapsed && (
                                                        <>
                                                            <span className="flex-1 whitespace-nowrap overflow-hidden text-ellipsis">
                                                                {item.title}
                                                            </span>
                                                            {isActive && (
                                                                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0" />
                                                            )}
                                                        </>
                                                    )}
                                                </Link>

                                                {/* Tooltip — only visible when collapsed on desktop */}
                                                {isCollapsed && (
                                                    <div className="
                                                        pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3
                                                        bg-gray-900 text-white text-xs font-medium px-2.5 py-1.5 rounded-md
                                                        whitespace-nowrap shadow-xl border border-gray-700
                                                        opacity-0 group-hover/tooltip:opacity-100
                                                        translate-x-1 group-hover/tooltip:translate-x-0
                                                        transition-all duration-150
                                                        z-[9999]
                                                    ">
                                                        {item.title}
                                                        {/* Arrow */}
                                                        <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
                                                    </div>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Logout */}
                <div className="p-3 border-t border-gray-700/50">
                    <div className="relative group/logout">
                        <button
                            onClick={() => setIsConfirmDialogOpen(true)}
                            className={`
                                flex items-center gap-3 w-full rounded-lg text-sm font-medium
                                bg-red-600/90 hover:bg-red-600 text-white transition-all
                                shadow-lg shadow-red-900/30 group
                                ${isCollapsed ? 'justify-center px-0 py-3' : 'px-4 py-3'}
                            `}
                        >
                            <LogOut size={18} className="group-hover:rotate-12 transition-transform shrink-0" />
                            {!isCollapsed && <span>Logout</span>}
                        </button>

                        {/* Logout tooltip when collapsed */}
                        {isCollapsed && (
                            <div className="
                                pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3
                                bg-gray-900 text-white text-xs font-medium px-2.5 py-1.5 rounded-md
                                whitespace-nowrap shadow-xl border border-gray-700
                                opacity-0 group-hover/logout:opacity-100
                                translate-x-1 group-hover/logout:translate-x-0
                                transition-all duration-150
                                z-[9999]
                            ">
                                Logout
                                <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={isConfirmDialogOpen}
                setOpen={setIsConfirmDialogOpen}
                confirmFunc={performLogout}
            />
        </>
    );
}
