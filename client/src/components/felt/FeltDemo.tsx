import React from 'react';
import { FeltButton, FeltCard, FeltInput } from '@/components/felt';
import { Heart, Star } from 'lucide-react';

export const FeltDemo = () => {
  return (
    <div className="p-8 space-y-8 bg-gradient-to-br from-felt-warm to-felt-sky min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-child-friendly text-felt-earth text-felt-shadow">
            Felt Design System Demo
          </h1>
          <p className="text-lg text-felt-earth/80 font-parent">
            Interactive components for Nomad Nurture Academy
          </p>
        </div>

        {/* Felt Buttons */}
        <FeltCard childFriendly className="space-y-4">
          <h2 className="text-2xl font-child-friendly text-felt-earth mb-4">
            Felt Buttons
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FeltButton feltColor="warm" childFriendly sparkle>
              Warm
            </FeltButton>
            <FeltButton feltColor="sage" childFriendly>
              Sage
            </FeltButton>
            <FeltButton feltColor="sky" feltSize="lg">
              Sky
            </FeltButton>
            <FeltButton feltColor="sunset" sparkle>
              <Star className="w-4 h-4 mr-2" />
              Sunset
            </FeltButton>
          </div>
        </FeltCard>

        {/* Felt Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <FeltCard 
            feltColor="mint" 
            interactive 
            childFriendly 
            floatEffect
            className="cursor-pointer"
          >
            <div className="space-y-3">
              <h3 className="text-xl font-child-friendly text-felt-earth">
                Interactive Card
              </h3>
              <p className="text-felt-earth/70">
                This card has hover effects and child-friendly animations!
              </p>
              <FeltButton feltColor="mint" feltSize="sm" childFriendly>
                Click me!
              </FeltButton>
            </div>
          </FeltCard>

          <FeltCard 
            feltColor="lavender" 
            glowEffect
            className="border-2 border-felt-lavender/30"
          >
            <div className="space-y-3">
              <h3 className="text-xl font-parent text-felt-earth">
                Glowing Card
              </h3>
              <p className="text-felt-earth/70">
                Perfect for highlighting important content or achievements.
              </p>
              <div className="flex space-x-2">
                <Heart className="w-5 h-5 text-felt-berry animate-felt-pulse" />
                <Star className="w-5 h-5 text-felt-sunset animate-felt-sparkle" />
              </div>
            </div>
          </FeltCard>
        </div>

        {/* Felt Inputs */}
        <FeltCard className="space-y-6">
          <h2 className="text-2xl font-child-friendly text-felt-earth">
            Felt Form Elements
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <FeltInput 
                feltColor="sky"
                label="Child-Friendly Input"
                helpText="This input has special animations for kids!"
                placeholder="Type something magical..."
                childFriendly
                icon={<Star className="w-4 h-4" />}
              />
              
              <FeltInput 
                feltColor="sage"
                label="Parent Input"
                placeholder="Professional input for adults"
                helpText="Clean, minimal design for parent interfaces"
              />
            </div>
            
            <div className="space-y-4">
              <FeltInput 
                feltColor="sunset"
                label="Email"
                type="email"
                placeholder="your@email.com"
                icon={<Heart className="w-4 h-4" />}
              />
              
              <FeltButton 
                feltColor="berry" 
                feltSize="lg" 
                childFriendly 
                sparkle
                className="w-full"
              >
                Submit Form
              </FeltButton>
            </div>
          </div>
        </FeltCard>

        {/* Color Palette */}
        <FeltCard className="space-y-4">
          <h2 className="text-2xl font-child-friendly text-felt-earth">
            Felt Color Palette
          </h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {(['warm', 'earth', 'sage', 'sky', 'sunset', 'berry', 'lavender', 'mint'] as const).map((color) => (
              <div key={color} className="text-center space-y-2">
                <div 
                  className={`w-16 h-16 rounded-xl felt-texture shadow-felt-soft bg-felt-${color} mx-auto cursor-pointer hover:scale-110 transition-transform`}
                />
                <span className="text-xs font-parent text-felt-earth capitalize">
                  {color}
                </span>
              </div>
            ))}
          </div>
        </FeltCard>

      </div>
    </div>
  );
};