"use client"

import {
    Home,
    Building2,
    Users,
    FileText,
    MessageSquare,
    Workflow,
    BarChart3,
    Shield,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronDown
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
            {
                title: "Dashboard",
                url: "/admin",
                icon: Home,
            },
            {
                title: "Users",
                url: "/admin/users",
                icon: Users,
            },
            {
                title: "Documents",
                url: "/admin/documents",
                icon: FileText,
            },
            {
                title: "Public Resolutions",
                url: "/admin/public-resolutions",
                icon: FileText,
            },
            {
                title: "Workflows",
                url: "/admin/workflow-automation",
                icon: Workflow,
            },
            {
                title: "Departments",
                url: "/admin/departments",
                icon: Building2,
            },
            {
                title: "audit logs",
                url: "/admin/audit-logs",
                icon: Workflow,
            },
            {
                title: "Reports",
                url: "/admin/report",
                icon: BarChart3,
            },
            {
                title: "Security",
                url: "/admin/security",
                icon: Shield,
            },
        ]
    },
    {
        title: "System",
        items: [
            {
                title: "Settings",
                url: "/admin/settings",
                icon: Settings,
            },
        ]
    }
];

export default function Sidebar() {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const pathname = usePathname();
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

    const handleLogout = () => {
        setIsConfirmDialogOpen(true);
    };

    const performLogout = () => {
        localStorage.clear();
        signOut({ callbackUrl: "/auth" });
    };

    type ConfirmDialogProps = {
        open: boolean;
        setOpen: (open: boolean) => void;
        confirmFunc: () => void;
    };

    const ConfirmDialog = ({ open, setOpen, confirmFunc }: ConfirmDialogProps) => {
        if (!open) return null;

        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] px-4">
                <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl transform transition-all">
                    <div className="p-6">
                        {/* Icon */}
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <LogOut className="w-6 h-6 text-red-600" />
                        </div>

                        {/* Content */}
                        <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                            Confirm Logout
                        </h3>
                        <p className="text-gray-600 text-center text-sm leading-relaxed mb-6">
                            Are you sure you want to logout? You will need to sign in again to access the dashboard.
                        </p>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-all shadow-lg shadow-red-600/30"
                                onClick={() => {
                                    confirmFunc();
                                    setOpen(false);
                                }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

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

            {/* Overlay for mobile */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[998]"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed top-0 left-0 h-screen w-[260px]
                bg-gradient-to-b from-gray-800 to-gray-900
                transition-transform duration-300 ease-in-out
                ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
                z-[999]
                flex flex-col
                shadow-2xl
            `}>
                {/* Header */}
                <div className="px-6 py-6 border-b border-gray-700/50">
                    <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden">
                            <Image
                                src="/dgit-logo.jpg"
                                alt="Logo"
                                width={40}
                                height={40}
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <h2 className="text-white font-bold text-base">Admin Portal</h2>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    {menuSections.map((section, sectionIndex) => (
                        <div key={section.title} className={sectionIndex > 0 ? 'mt-8' : ''}>
                            {/* Section Title */}
                            <div className="px-3 mb-3">
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                    {section.title}
                                </h3>
                            </div>

                            {/* Section Items */}
                            <ul className="space-y-1">
                                {section.items.map((item) => {
                                    const isActive = pathname === item.url;
                                    return (
                                        <li key={item.title}>
                                            <Link
                                                href={item.url}
                                                className={`
                                                    group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                                                    ${isActive
                                                        ? 'bg-gray-700 text-white shadow-lg shadow-gray-900/50'
                                                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                                                    }
                                                `}
                                                onClick={() => setIsMobileOpen(false)}
                                            >
                                                <item.icon
                                                    size={18}
                                                    className={`
                                                        ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}
                                                        transition-colors
                                                    `}
                                                />
                                                <span className="flex-1">{item.title}</span>
                                                {isActive && (
                                                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Logout Button */}
                <div className="p-4 border-t border-gray-700/50">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-sm font-medium bg-red-600/90 hover:bg-red-600 text-white transition-all shadow-lg shadow-red-900/30 group"
                    >
                        <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
                        <span>Logout</span>
                    </button>
                </div>
            </div>

            {/* Confirm Dialog */}
            <ConfirmDialog
                open={isConfirmDialogOpen}
                setOpen={setIsConfirmDialogOpen}
                confirmFunc={performLogout}
            />
        </>
    );
}
