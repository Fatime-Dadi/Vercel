'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useForgotPasswordMutation } from '@/lib/redux/slices/AuthSlice';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const loadingToast = toast.loading('Checking your account and preparing the reset email...');

        try {
            const response = await forgotPassword({ email }).unwrap();
            toast.dismiss(loadingToast);
            setIsSubmitted(true);
            toast.success(response.message || 'If the email is registered, a reset link has been sent.');
        } catch (error) {
            toast.dismiss(loadingToast);
            const message =
                typeof error === 'object' &&
                error !== null &&
                'data' in error &&
                typeof (error as { data?: { error?: string } }).data?.error === 'string'
                    ? (error as { data: { error: string } }).data.error
                    : 'We could not start the password reset process. Please try again.';
            toast.error(message);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen flex items-center justify-center px-6 bg-gray-50">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
                            </svg>
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Check Your Email
                        </h2>
                        <p className="text-gray-600 mb-2">
                            We've sent a password reset link to
                        </p>
                        <p className="text-blue-600 font-semibold mb-6">
                            {email}
                        </p>
                        <p className="text-sm text-gray-500 mb-8">
                            Click the link in the email to reset your password. If you don't see the email, check your spam folder.
                        </p>

                        <div className="space-y-3">
                            <Link
                                href="/auth/login"
                                className="block w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition-all duration-300 hover:scale-[1.02] shadow-lg"
                            >
                                Back to Login
                            </Link>
                            <button
                                onClick={() => setIsSubmitted(false)}
                                className="block w-full text-gray-600 hover:text-gray-900 font-medium py-3 transition-colors"
                            >
                                Resend Email
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-gray-50">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
                    <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-8">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-4">
                        Password Reset
                    </h1>
                    <p className="text-gray-600 text-center mb-8 leading-relaxed">
                        Provide Email address associated With Your Account To Recover Your Password
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Example@gmail.com"
                                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3.5 rounded-lg transition-all duration-300 hover:scale-[1.02] shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Sending...</span>
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </button>

                        <div className="text-center pt-4">
                            <Link
                                href="/auth/login"
                                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors group"
                            >
                                <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Back to Login
                            </Link>
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <p className="text-sm text-gray-500 text-center">
                            Need help?{' '}
                            <a href="mailto:support@dgit.gov.rw" className="text-blue-600 hover:text-blue-700 font-medium">
                                Contact Support
                            </a>
                        </p>
                    </div>
                </div>

                <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="flex gap-3">
                        <div className="flex-shrink-0">
                            <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-blue-900 mb-1">
                                Security Note
                            </h3>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                For your security, the password reset link will expire in 1 hour. If you didn't request this reset, you can safely ignore this message.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
