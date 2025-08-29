
// Felt Design System - CSS Custom Properties and Utilities
export const feltTokens = {
  colors: {
    // Primary felt colors
    'felt-orange': '#FF6B35',
    'felt-orange-light': '#FF8A65',
    'felt-orange-dark': '#E55722',
    
    // Secondary colors
    'felt-cream': '#FFF8F0',
    'felt-brown': '#8D5524',
    'felt-brown-light': '#B8955A',
    'felt-brown-dark': '#654012',
    
    // Accent colors
    'felt-green': '#4CAF50',
    'felt-blue': '#2196F3',
    'felt-purple': '#9C27B0',
    'felt-red': '#F44336',
    
    // Neutral felt tones
    'felt-beige': '#F5F1E8',
    'felt-tan': '#E8D7B9',
    'felt-coffee': '#5D4037'
  },
  
  shadows: {
    'felt-soft': '0 2px 8px rgba(141, 85, 36, 0.1)',
    'felt-medium': '0 4px 16px rgba(141, 85, 36, 0.15)',
    'felt-strong': '0 8px 32px rgba(141, 85, 36, 0.2)',
    'felt-inner': 'inset 0 2px 4px rgba(141, 85, 36, 0.1)'
  },
  
  borders: {
    'stitch-light': '2px dashed rgba(141, 85, 36, 0.3)',
    'stitch-medium': '3px dashed rgba(141, 85, 36, 0.5)',
    'stitch-heavy': '4px dashed rgba(141, 85, 36, 0.7)'
  },
  
  textures: {
    'felt-texture': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23ffffff' fill-opacity='0.05' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E")`,
    'patch-texture': 'radial-gradient(circle at center, rgba(255,255,255,0.1) 1px, transparent 1px)'
  }
};

// CSS Custom Properties
export const feltCSSVariables = `
:root {
  --felt-orange: #FF6B35;
  --felt-orange-light: #FF8A65;
  --felt-orange-dark: #E55722;
  --felt-cream: #FFF8F0;
  --felt-brown: #8D5524;
  --felt-brown-light: #B8955A;
  --felt-brown-dark: #654012;
  --felt-green: #4CAF50;
  --felt-blue: #2196F3;
  --felt-purple: #9C27B0;
  --felt-red: #F44336;
  --felt-beige: #F5F1E8;
  --felt-tan: #E8D7B9;
  --felt-coffee: #5D4037;
  
  --felt-soft-shadow: 0 2px 8px rgba(141, 85, 36, 0.1);
  --felt-medium-shadow: 0 4px 16px rgba(141, 85, 36, 0.15);
  --felt-strong-shadow: 0 8px 32px rgba(141, 85, 36, 0.2);
  --felt-inner-shadow: inset 0 2px 4px rgba(141, 85, 36, 0.1);
  
  --stitch-light: 2px dashed rgba(141, 85, 36, 0.3);
  --stitch-medium: 3px dashed rgba(141, 85, 36, 0.5);
  --stitch-heavy: 4px dashed rgba(141, 85, 36, 0.7);
}

/* Felt utility classes */
.felt-card {
  background: var(--felt-cream);
  border: var(--stitch-light);
  box-shadow: var(--felt-soft-shadow);
  position: relative;
}

.felt-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23ffffff' fill-opacity='0.05' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E");
  pointer-events: none;
  border-radius: inherit;
}

.felt-button {
  background: var(--felt-orange);
  color: white;
  border: var(--stitch-medium);
  box-shadow: var(--felt-medium-shadow);
  position: relative;
  overflow: hidden;
}

.felt-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255,255,255,0.1) 1px, transparent 1px);
  background-size: 8px 8px;
  pointer-events: none;
}

.felt-button:hover {
  background: var(--felt-orange-light);
  transform: translateY(-1px);
  box-shadow: var(--felt-strong-shadow);
}

.felt-badge {
  background: var(--felt-brown);
  color: white;
  border: var(--stitch-light);
  position: relative;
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

.felt-input {
  background: var(--felt-beige);
  border: var(--stitch-light);
  box-shadow: var(--felt-inner-shadow);
}

.felt-input:focus {
  border: var(--stitch-medium);
  box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
}

/* Parallax and depth utilities */
.felt-layer-1 {
  transform: translateZ(10px);
  z-index: 1;
}

.felt-layer-2 {
  transform: translateZ(20px);
  z-index: 2;
}

.felt-layer-3 {
  transform: translateZ(30px);
  z-index: 3;
}

.felt-parallax-container {
  perspective: 100px;
  overflow-x: hidden;
  overflow-y: auto;
}

/* Animation utilities */
.felt-pulse {
  animation: felt-pulse 2s ease-in-out infinite;
}

@keyframes felt-pulse {
  0%, 100% {
    box-shadow: var(--felt-soft-shadow);
  }
  50% {
    box-shadow: var(--felt-strong-shadow);
    transform: translateY(-2px);
  }
}

.felt-stitch-animate {
  border-style: dashed;
  animation: felt-stitch 3s linear infinite;
}

@keyframes felt-stitch {
  0% { border-color: rgba(141, 85, 36, 0.3); }
  50% { border-color: rgba(141, 85, 36, 0.7); }
  100% { border-color: rgba(141, 85, 36, 0.3); }
}

/* Responsive utilities */
@media (max-width: 768px) {
  .felt-card {
    border-width: 1px;
  }
  
  .felt-button {
    border-width: 2px;
  }
  
  .felt-badge {
    border-width: 1px;
  }
}
`;
