import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowRight, Globe, Star, Users, Play } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { trackUserEvent } from '@/lib/analytics';
import { FeltButton, FeltCard, FeltBadge, FeltContainer } from '@/components/ui/felt-components';
import BuddyPuppy from '@/components/characters/BuddyPuppy';
import { motion } from 'framer-motion';
// import '../../../styles/felt.css.ts'; // This line is removed as its content is now in the components or main CSS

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
    <FeltContainer className="min-h-screen felt-parallax-container relative overflow-hidden">
      {/* Felt background with texture */}
      <div className="absolute inset-0 bg-felt-cream">
        <div className="absolute inset-0 bg-felt-texture opacity-30"></div>
      </div>

      {/* Floating felt shapes background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-10 w-32 h-32 bg-felt-sage rounded-full shadow-felt-soft felt-float"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-felt-sky rounded-full shadow-felt-soft felt-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-32 left-1/3 w-20 h-20 bg-felt-sunset rounded-full shadow-felt-soft felt-float" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Hero Content */}
      <section className="relative z-10 px-4 sm:px-6 lg:px-8 pt-20 pb-16 felt-layer-2">
        <div className="max-w-7xl mx-auto text-center">
          {/* Buddy Character - Positioning adjusted to be above the fold */}
          <div className="absolute top-0 right-0 -mt-10 md:-mt-20 lg:-mt-32">
            <BuddyPuppy className="w-40 h-40 md:w-64 md:h-64 lg:w-96 lg:h-96" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <FeltBadge feltColor="sage" className="inline-flex items-center px-6 py-3 text-sm font-medium mb-8 felt-pulse">
              <Globe className="h-4 w-4 mr-2" />
              World-Class Education for Global Families
              <div className="ml-2 flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 text-yellow-400 fill-current" />
                ))}
              </div>
            </FeltBadge>

            {/* Main Headline with Felt Styling */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-felt-coffee mb-8 leading-tight font-child-friendly">
              Your Child's
              <span className="text-felt-sunset block relative">
                Global Classroom
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-felt-sunset opacity-60 rounded-full"></div>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-felt-coffee/80 mb-10 max-w-3xl mx-auto leading-relaxed px-4 font-parent">
              Nomad Nurture Academy brings world-class education to your worldschooling family. 
              Culturally-responsive learning activities for children aged 2-12, designed by experts 
              and loved by families around the globe.
            </p>
          </motion.div>

          {/* Social Proof with Animation */}
          <div className="flex items-center justify-center gap-4 lg:gap-6 mb-10 text-sm text-felt-coffee/80 flex-wrap">
            <FeltCard feltColor="cream" depth="raised" className="flex items-center px-4 py-3 rounded-lg shadow-felt-soft">
              <Users className="h-5 w-5 mr-2 text-felt-sage" />
              <span className="font-semibold">{socialProofCount}+</span>
              <span className="ml-1">Families Already Learning</span>
            </FeltCard>
            <div className="hidden sm:block w-1 h-1 bg-felt-sage rounded-full opacity-50"></div>
            <FeltCard feltColor="warm" depth="raised" className="flex items-center px-4 py-3 rounded-lg shadow-felt-soft">
              <span className="font-semibold">15+</span>
              <span className="ml-1">Countries</span>
            </FeltCard>
            <div className="hidden sm:block w-1 h-1 bg-felt-sage rounded-full opacity-50"></div>
            <FeltCard feltColor="tan" depth="raised" className="flex items-center px-4 py-3 rounded-lg shadow-felt-soft">
              <span className="font-semibold">200+</span>
              <span className="ml-1">Activities</span>
            </FeltCard>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16">
            <FeltButton
              feltColor="sunset"
              size="lg"
              className="w-full sm:w-auto px-8 py-4 text-lg font-semibold transform hover:-translate-y-2 hover:shadow-felt-strong"
            >
              Try 3 Activities Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </FeltButton>

            <FeltButton
              feltColor="sage"
              size="lg"
              className="w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-felt-warm border-felt-earth text-felt-earth hover:bg-felt-earth hover:text-white"
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </FeltButton>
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
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 felt-layer-1">
          <FeltCard feltColor="cream" depth="raised" className="text-center p-8">
            <div className="w-16 h-16 bg-felt-sky rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-felt-soft border-2 border-dashed border-felt-sky/30">
              <Globe className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-felt-coffee text-xl mb-3 font-child-friendly">Cultural Learning</h3>
            <p className="text-felt-coffee/70 text-sm leading-relaxed font-parent">Activities designed around your travel destinations and local cultures</p>
            <div className="mt-4 h-1 w-16 bg-felt-sky mx-auto rounded-full border border-dashed border-felt-sky/50"></div>
          </FeltCard>

          <FeltCard feltColor="warm" depth="raised" className="text-center p-8">
            <div className="w-16 h-16 bg-felt-sage rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-felt-soft border-2 border-dashed border-felt-sage/30">
              <Users className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-felt-coffee text-xl mb-3 font-child-friendly">Age-Appropriate</h3>
            <p className="text-felt-coffee/70 text-sm leading-relaxed font-parent">Tailored content for ages 2-4, 5-7, and 8-12 with developmental milestones</p>
            <div className="mt-4 h-1 w-16 bg-felt-sage mx-auto rounded-full border border-dashed border-felt-sage/50"></div>
          </FeltCard>

          <FeltCard feltColor="tan" depth="raised" className="text-center p-8">
            <div className="w-16 h-16 bg-felt-sunset rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-felt-soft border-2 border-dashed border-felt-sunset/30">
              <Play className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-felt-coffee text-xl mb-3 font-child-friendly">Interactive & Voice</h3>
            <p className="text-felt-coffee/70 text-sm leading-relaxed font-parent">Hands-on activities with AI voice assistance in multiple languages</p>
            <div className="mt-4 h-1 w-16 bg-felt-sunset mx-auto rounded-full border border-dashed border-felt-sunset/50"></div>
          </FeltCard>
        </div>
      </section>
    </FeltContainer>
  );
}