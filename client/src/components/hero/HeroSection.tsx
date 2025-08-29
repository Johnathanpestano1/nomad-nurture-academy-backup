import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowRight, Globe, Star, Users, Play } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { trackUserEvent } from '@/lib/analytics';
import { FeltButton, FeltCard, FeltBadge, FeltContainer } from '@/components/ui/felt-components';
import BuddyPuppy from '@/components/characters/BuddyPuppy';
import '../../../styles/felt.css.ts';

// Lazy load voice navigation
const VoiceNavigation = React.lazy(() => import('@/voice/components/VoiceNavigation'));

interface HeroSectionProps {
  onCtaClick?: () => void;
}

export function HeroSection({ onCtaClick }: HeroSectionProps) {
  const [socialProofCount, setSocialProofCount] = useState(50);
  const [showVoice, setShowVoice] = useState(false);

  // Load voice component on idle
  useEffect(() => {
    const idleCallback = () => {
      setShowVoice(true);
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(idleCallback);
    } else {
      setTimeout(idleCallback, 2000);
    }
  }, []);

  // Animate social proof counter
  useEffect(() => {
    const interval = setInterval(() => {
      setSocialProofCount(prev => {
        const newCount = prev + Math.floor(Math.random() * 3);
        return newCount > 150 ? 50 + Math.floor(Math.random() * 10) : newCount;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleCtaClick = () => {
    // Analytics tracking
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'hero_cta_click', {
        event_category: 'engagement',
        event_label: 'try_3_activities_free'
      });
    }

    // Custom analytics
    import('../../lib/analytics').then(({ track }) => {
      track('hero_cta_click', {
        location: 'hero_section',
        button_text: 'Try 3 Activities Free'
      });
    });

    onCtaClick?.();
  };

  return (
    <FeltContainer className="felt-parallax-container">
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-felt-cream to-felt-beige overflow-hidden px-4 sm:px-6 lg:px-8">
        {/* Felt Background Layers */}
        <div className="absolute inset-0">
          {/* Base layer with texture */}
          <div className="absolute inset-0 bg-felt-cream" style={{ backgroundImage: 'var(--felt-texture)' }}></div>

          {/* Parallax elements */}
          <div className="felt-layer-1 absolute top-20 left-10 w-32 h-32 bg-felt-orange rounded-full opacity-10"></div>
          <div className="felt-layer-2 absolute bottom-32 right-20 w-24 h-24 bg-felt-brown rounded-full opacity-15"></div>
          <div className="felt-layer-3 absolute top-1/2 left-1/4 w-16 h-16 bg-felt-green rounded-full opacity-20"></div>

          {/* Stitched border effect */}
          <div className="absolute inset-x-0 top-0 h-2 border-t-4 border-dashed border-felt-brown opacity-30"></div>
          <div className="absolute inset-x-0 bottom-0 h-2 border-b-4 border-dashed border-felt-brown opacity-30"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Buddy Character */}
            <div className="absolute bottom-0 right-0 -mb-10 md:-mb-20 lg:-mb-32">
              <BuddyPuppy className="w-40 h-40 md:w-64 md:h-64 lg:w-96 lg:h-96" />
            </div>

            {/* Badge */}
            <FeltBadge className="inline-flex items-center px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6 lg:mb-8 felt-pulse">
              <Globe className="h-4 w-4 mr-2" />
              World-Class Education for Global Families
              <div className="ml-2 flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 text-yellow-400 fill-current" />
                ))}
              </div>
            </FeltBadge>

            {/* Main Headline with Felt Styling */}
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-felt-coffee mb-6 sm:mb-8 leading-tight">
              Your Child's
              <span className="text-felt-orange block relative">
                Global Classroom
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-32 h-1 border-b-2 border-dashed border-felt-orange opacity-50"></div>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg md:text-xl text-felt-brown mb-6 sm:mb-8 lg:mb-10 max-w-3xl mx-auto leading-relaxed px-4">
              Nomad Nurture Academy brings world-class education to your worldschooling family. 
              Culturally-responsive learning activities for children aged 2-12, designed by experts 
              and loved by families around the globe.
            </p>

            {/* Social Proof with Animation */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 lg:gap-6 mb-6 sm:mb-8 lg:mb-10 text-xs sm:text-sm text-felt-brown-light flex-wrap">
              <FeltCard className="flex items-center px-3 py-2 rounded-lg">
                <Users className="h-4 w-4 mr-2" />
                <span className="font-semibold">{socialProofCount}+</span>
                <span className="ml-1">Families Already Learning</span>
              </FeltCard>
              <div className="hidden sm:block w-1 h-1 bg-felt-brown rounded-full"></div>
              <FeltCard className="flex items-center px-3 py-2 rounded-lg">
                <span className="font-semibold">15+</span>
                <span className="ml-1">Countries</span>
              </FeltCard>
              <div className="hidden sm:block w-1 h-1 bg-felt-brown rounded-full"></div>
              <FeltCard className="flex items-center px-3 py-2 rounded-lg">
                <span className="font-semibold">200+</span>
                <span className="ml-1">Activities</span>
              </FeltCard>
            </div>

            {/* CTA with Felt Design */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12">
              <FeltButton 
                onClick={handleCtaClick}
                size="lg" 
                className="felt-button px-10 py-4 rounded-full text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 border-4 border-dashed border-felt-orange-dark"
              >
                Try 3 Activities Free
                <ArrowRight className="ml-3 h-6 w-6" />
              </FeltButton>

              <Button 
                size="lg" 
                variant="outline" 
                className="felt-input border-4 border-dashed border-felt-brown text-felt-coffee px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 hover:bg-felt-tan"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            {/* Voice Navigation Component */}
            {showVoice && (
              <React.Suspense fallback={<div className="h-16"></div>}>
                <div className="mb-8">
                  <VoiceNavigation className="max-w-md mx-auto" />
                </div>
              </React.Suspense>
            )}
          </div>

          {/* Feature Preview Cards */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <FeltCard className="text-center p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-felt-orange rounded-lg flex items-center justify-center mx-auto mb-6 felt-badge">
                <Globe className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-felt-coffee text-xl mb-3">Cultural Learning</h3>
              <p className="text-felt-brown text-sm leading-relaxed">Activities designed around your travel destinations and local cultures</p>
              <div className="mt-4 h-1 w-16 bg-felt-orange mx-auto rounded border border-dashed border-felt-orange-dark"></div>
            </FeltCard>

            <FeltCard className="text-center p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-felt-blue rounded-lg flex items-center justify-center mx-auto mb-6 felt-badge">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-felt-coffee text-xl mb-3">Age-Appropriate</h3>
              <p className="text-felt-brown text-sm leading-relaxed">Tailored content for ages 2-4, 5-7, and 8-12 with developmental milestones</p>
              <div className="mt-4 h-1 w-16 bg-felt-blue mx-auto rounded border border-dashed border-blue-600"></div>
            </FeltCard>

            <FeltCard className="text-center p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-felt-green rounded-lg flex items-center justify-center mx-auto mb-6 felt-badge">
                <Play className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-felt-coffee text-xl mb-3">Interactive & Voice</h3>
              <p className="text-felt-brown text-sm leading-relaxed">Hands-on activities with AI voice assistance in multiple languages</p>
              <div className="mt-4 h-1 w-16 bg-felt-green mx-auto rounded border border-dashed border-green-600"></div>
            </FeltCard>
          </div>
        </div>
      </section>
    </FeltContainer>
  );
}