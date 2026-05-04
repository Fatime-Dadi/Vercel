'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Home, Shield, User } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const getRoleIcon = (role: string) => {
        switch (role) {
            case "Admin":
                return <User className="h-6 w-6" />;
            case "Registry":
                return <Shield className="h-6 w-6" />;
            case "Staff":
                return <Home className="h-6 w-6" />;
            default:
                return <User className="h-6 w-6" />;
        }
    };

    const getRoleMessage = (role: string) => {
        switch (role) {
            case "Admin":
                return "Welcome back, Admin!";
            case "Registry":
                return "Welcome back, Registry!";
            case "Staff":
                return "Welcome back, Staff!";
            default:
                return "Welcome back!";
        }
    };

    const getRedirectPath = (role: string) => {
        switch (role) {
            case "Admin":
                return "/admin";
            case "Registry":
                return "/Registry";
            case "Staff":
                return "/Department";
            default:
                return "/";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const loadingToast = toast.loading('Signing you in...');

        try {
            const result = await signIn("credentials", {
                redirect: false,
                email,
                password,
            });
            
            if (result?.error) {
                toast.dismiss(loadingToast);
                const message =
                    result.error === 'CredentialsSignin'
                        ? 'The email or password you entered is not correct.'
                        : result.error.toLowerCase().includes('deactivated')
                            ? 'Your account is inactive. Please contact an administrator.'
                            : 'We could not sign you in right now. Please try again.';
                toast.error(message);
            } else {
                const sessionResponse = await fetch('/api/auth/session');
                const session = await sessionResponse.json();

                const userRole = session?.user?.role;
                
                if (!userRole) {
                    toast.dismiss(loadingToast);
                    toast.error('Your account was found, but we could not determine where to send you.');
                    setIsLoading(false);
                    return;
                }

                const redirectPath = getRedirectPath(userRole);
                const welcomeMessage = getRoleMessage(userRole);

                toast.dismiss(loadingToast);
                toast.success(`${welcomeMessage} Redirecting to your workspace...`, {
                    icon: getRoleIcon(userRole),
                    duration: 2500,
                });
                
                setTimeout(() => {
                    router.push(redirectPath);
                }, 1500);
            }
        } catch (error) {
            toast.dismiss(loadingToast);
            toast.error('Sign-in failed because the server could not be reached. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        if (name === 'rememberMe') {
            setRememberMe(checked);
        } else if (name === 'email') {
            setEmail(value);
        } else if (name === 'password') {
            setPassword(value);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left side - Login Form */}
            <div className="flex-1 flex items-center justify-center px-8 md:px-16 lg:px-24 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Welcome Header */}
                    <div className="mb-10">
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3 flex items-center gap-3">
                            Welcome Back
                            <span className="text-5xl animate-wave">👋</span>
                        </h1>
                        <p className="text-gray-600 text-lg">
                            Sign in to access your dashboard
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email Input */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={handleChange}
                                placeholder="email@gmail.com"
                                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900"
                                required
                            />
                        </div>

                        {/* Password Input */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 pr-12"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={rememberMe}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                />
                                <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                                    Remember me
                                </span>
                            </label>
                            <Link
                                href="/auth/forgot-password"
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3.5 rounded-lg transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl"
                        >
                            {isLoading ? 'Logging in...' : 'Login'}
                        </button>

                        {/* Divider */}
                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-gray-50 text-gray-500">Or continue with</span>
                            </div>
                        </div>

                        {/* Social Login Buttons */}
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                className="flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all hover:shadow-md"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span className="text-sm font-medium text-gray-700">Google</span>
                            </button>
                            <button
                                type="button"
                                className="flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all hover:shadow-md"
                            >
                                <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                                <span className="text-sm font-medium text-gray-700">Facebook</span>
                            </button>
                        </div>

                        <p className="text-center text-sm text-gray-600 mt-6">
                            Don't have an account?{' '}
                            <Link href="/auth/register" className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </form>
                </div>
            </div>

            <div className="hidden lg:flex flex-1 bg-blue-500 via-indigo-500 to-purple-600 items-center justify-center p-12 relative overflow-hidden">
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
                </div>
                <div className="relative z-10 text-center max-w-lg">
                    <div className="mb-8 relative">
                        <div className="relative bg-white/10 backdrop-blur-sm rounded-3xl p-8 shadow-2xl">
                            <div className="flex items-center justify-center mb-6">
                                <div className="relative">
                                    <div className="w-80 h-52 bg-gray-800 rounded-t-2xl shadow-2xl relative overflow-hidden">
                                        <div className="absolute inset-2 bg-gradient-to-br from-blue-400 to-indigo-400 rounded-lg p-4">
                                            <div className="space-y-2">
                                                {[1, 2, 3].map((i) => (
                                                    <div
                                                        key={i}
                                                        className="bg-white/90 rounded-lg p-3 shadow-lg transform hover:scale-105 transition-transform cursor-pointer animate-float"
                                                        style={{ animationDelay: `${i * 0.2}s` }}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-10 bg-blue-100 rounded flex items-center justify-center">
                                                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                                                                    <path d="M14 2v6h6M16 13H8m8 4H8m8 4H8" />
                                                                </svg>
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="h-2 bg-gray-200 rounded w-20 mb-1"></div>
                                                                <div className="h-1.5 bg-gray-100 rounded w-16"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-96 h-3 bg-gray-700 rounded-b-2xl shadow-xl"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <h2 className="text-4xl font-bold text-white mb-4">
                        Document Management Made Simple
                    </h2>
                    <p className="text-blue-100 text-lg leading-relaxed">
                        Streamline your workflow with our comprehensive electronic document and correspondence management system.
                    </p>
                </div>
            </div>

            <style jsx>{`
                @keyframes wave {
                    0%, 100% { transform: rotate(0deg); }
                    10%, 30% { transform: rotate(14deg); }
                    20% { transform: rotate(-8deg); }
                    40% { transform: rotate(-4deg); }
                    50% { transform: rotate(10deg); }
                }
                .animate-wave {
                    animation: wave 2s infinite;
                    transform-origin: 70% 70%;
                    display: inline-block;
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                .animate-float {
                    animation: float 3s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
}
