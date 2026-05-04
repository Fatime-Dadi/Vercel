'use client';
import React from 'react';
import HeroSection from '@/app/(landingPage)/hero/page';
import FeaturesSection from '@/app/(landingPage)/feature/page';
import ModulesSection from '@/app/(landingPage)/modules/page';
import ContactSection from '@/app/(landingPage)/contact/page';


const HomePage: React.FC = () => {
    return (
        <div className="min-h-screen">
            <HeroSection />
            <FeaturesSection />
            <ModulesSection />
            <ContactSection />
        </div>
    );
};

export default HomePage;