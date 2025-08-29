
/* Enhanced 3D Felt Design System */

/* CSS Custom Properties for Felt Design */
export const feltCSSVariables = `
:root {
  /* Primary Felt Colors */
  --felt-warm: #F4E4C1;
  --felt-earth: #8B7355;
  --felt-sage: #9CAF88;
  --felt-sky: #A8C8EC;
  --felt-sunset: #F4A261;
  --felt-coffee: #5D4037;
  --felt-cream: #FFF8F0;
  --felt-tan: #E8D7B9;
  
  /* 3D Felt Shadows */
  --felt-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3);
  --felt-shadow-pressed: 0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  --felt-shadow-soft: 0 2px 8px rgba(139, 115, 85, 0.1);
  --felt-shadow-medium: 0 4px 16px rgba(139, 115, 85, 0.15);
  --felt-shadow-strong: 0 8px 32px rgba(139, 115, 85, 0.2);
  --felt-shadow-inner: inset 0 2px 4px rgba(139, 115, 85, 0.1);
  
  /* Stitching Effects */
  --stitch-light: 2px dashed rgba(139, 115, 85, 0.3);
  --stitch-medium: 3px dashed rgba(139, 115, 85, 0.5);
  --stitch-heavy: 4px dashed rgba(139, 115, 85, 0.7);
  
  /* Felt Textures */
  --felt-texture: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23ffffff' fill-opacity='0.05' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E");
  --patch-texture: radial-gradient(circle at center, rgba(255,255,255,0.1) 1px, transparent 1px);
}

/* 3D Felt Component Classes */
.felt-card {
  background: var(--felt-cream);
  border: var(--stitch-light);
  box-shadow: var(--felt-shadow-soft);
  position: relative;
  transform-style: preserve-3d;
  transition: all 0.3s ease;
}

.felt-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: var(--felt-texture);
  pointer-events: none;
  border-radius: inherit;
  opacity: 0.6;
}

.felt-card:hover {
  transform: translateY(-4px) rotateX(2deg);
  box-shadow: var(--felt-shadow-medium);
}

.felt-button {
  background: var(--felt-sunset);
  color: white;
  border: var(--stitch-medium);
  box-shadow: var(--felt-shadow);
  position: relative;
  overflow: hidden;
  transform-style: preserve-3d;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.felt-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--patch-texture);
  background-size: 8px 8px;
  pointer-events: none;
  border-radius: inherit;
}

.felt-button:hover {
  background: color-mix(in srgb, var(--felt-sunset) 80%, white 20%);
  transform: translateY(-2px) scale(1.02);
  box-shadow: var(--felt-shadow-strong);
}

.felt-button:active {
  transform: translateY(0) scale(0.98);
  box-shadow: var(--felt-shadow-pressed);
}

.felt-input {
  background: var(--felt-warm);
  border: var(--stitch-light);
  box-shadow: var(--felt-shadow-inner);
  position: relative;
  transition: all 0.3s ease;
}

.felt-input::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: var(--felt-texture);
  pointer-events: none;
  border-radius: inherit;
  opacity: 0.3;
}

.felt-input:focus {
  border: var(--stitch-medium);
  box-shadow: 0 0 0 3px rgba(244, 162, 97, 0.2), var(--felt-shadow-inner);
  outline: none;
}

.felt-badge {
  background: var(--felt-earth);
  color: white;
  border: var(--stitch-light);
  position: relative;
  box-shadow: var(--felt-shadow-soft);
}

.felt-badge::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--patch-texture);
  background-size: 4px 4px;
  pointer-events: none;
  border-radius: inherit;
}

/* 3D Parallax Layers */
.felt-parallax-container {
  perspective: 1000px;
  overflow-x: hidden;
  overflow-y: auto;
  transform-style: preserve-3d;
}

.felt-layer-1 {
  transform: translateZ(50px);
  z-index: 1;
}

.felt-layer-2 {
  transform: translateZ(100px);
  z-index: 2;
}

.felt-layer-3 {
  transform: translateZ(150px);
  z-index: 3;
}

/* Enhanced Animations */
.felt-pulse {
  animation: feltPulse 2s ease-in-out infinite;
}

@keyframes feltPulse {
  0%, 100% {
    box-shadow: var(--felt-shadow-soft);
    transform: translateY(0);
  }
  50% {
    box-shadow: var(--felt-shadow-medium);
    transform: translateY(-2px);
  }
}

.felt-stitch-animate {
  border-style: dashed;
  animation: feltStitch 3s linear infinite;
}

@keyframes feltStitch {
  0% { border-color: rgba(139, 115, 85, 0.3); }
  50% { border-color: rgba(139, 115, 85, 0.7); }
  100% { border-color: rgba(139, 115, 85, 0.3); }
}

.felt-float {
  animation: feltFloat 6s ease-in-out infinite;
}

@keyframes feltFloat {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  33% {
    transform: translateY(-10px) rotate(1deg);
  }
  66% {
    transform: translateY(-5px) rotate(-1deg);
  }
}

/* Buddy Character Specific Styles */
.buddy-character {
  filter: drop-shadow(0 4px 8px rgba(139, 115, 85, 0.3));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.buddy-character:hover {
  transform: scale(1.05) translateY(-5px);
  filter: drop-shadow(0 8px 16px rgba(139, 115, 85, 0.4));
}

/* Responsive Felt Design */
@media (max-width: 768px) {
  .felt-card {
    border-width: 1px;
  }
  
  .felt-button {
    border-width: 2px;
  }
  
  .felt-parallax-container {
    perspective: 500px;
  }
  
  .felt-layer-1 {
    transform: translateZ(25px);
  }
  
  .felt-layer-2 {
    transform: translateZ(50px);
  }
  
  .felt-layer-3 {
    transform: translateZ(75px);
  }
}

/* Dark Mode Felt Adjustments */
@media (prefers-color-scheme: dark) {
  :root {
    --felt-cream: #2A2522;
    --felt-warm: #3A332E;
    --felt-earth: #4A3D36;
  }
}
`;

/* Export utility functions for felt design */
export const feltTokens = {
  colors: {
    warm: '#F4E4C1',
    earth: '#8B7355',
    sage: '#9CAF88',
    sky: '#A8C8EC',
    sunset: '#F4A261',
    coffee: '#5D4037',
    cream: '#FFF8F0',
    tan: '#E8D7B9',
  },
  
  shadows: {
    soft: '0 2px 8px rgba(139, 115, 85, 0.1)',
    medium: '0 4px 16px rgba(139, 115, 85, 0.15)',
    strong: '0 8px 32px rgba(139, 115, 85, 0.2)',
    inner: 'inset 0 2px 4px rgba(139, 115, 85, 0.1)',
    felt: '0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
  },
  
  borders: {
    stitchLight: '2px dashed rgba(139, 115, 85, 0.3)',
    stitchMedium: '3px dashed rgba(139, 115, 85, 0.5)',
    stitchHeavy: '4px dashed rgba(139, 115, 85, 0.7)',
  },
};

export default feltCSSVariables;
