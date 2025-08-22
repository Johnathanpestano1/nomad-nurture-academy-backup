import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import logoMain from "@/assets/branding/logo-main-new.png";

interface HeaderProps {
  activeView: 'parent' | 'child';
  onViewChange: (view: 'parent' | 'child') => void;
}

export default function Header({ activeView, onViewChange }: HeaderProps) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50 border-b border-gray-200" style={{backgroundColor: '#ffffff', color: '#000000', minHeight: '80px'}}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-3">
          {/* Logo Section */}
          <Link href="/">
            <div className="flex items-center cursor-pointer group">
              <img 
                src={logoMain} 
                alt="Nomad Nurture Academy Logo" 
                className="h-24 w-auto group-hover:scale-105 transition-transform duration-300"
                data-testid="img-logo"
              />
            </div>
          </Link>
          
          {/* Navigation Links */}
          <nav className="flex items-center space-x-6" style={{display: 'flex', visibility: 'visible', opacity: '1'}}>
            <Link 
              href="/" 
              data-testid="link-home" 
              className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
              style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
            >
              <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>🏠 Home</span>
              <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
            </Link>
            {user && (
              <Link 
                href="/dashboard" 
                data-testid="link-dashboard" 
                className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
              >
                <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>📊 Dashboard</span>
                <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
              </Link>
            )}
            <Link 
              href="/about" 
              data-testid="link-about" 
              className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
              style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
            >
              <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>📖 About</span>
              <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
            </Link>
            <Link 
              href="/pricing" 
              data-testid="link-pricing" 
              className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
              style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
            >
              <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>🔥 Pricing</span>
              <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
            </Link>
            <Link 
              href="/community" 
              data-testid="link-community" 
              className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
              style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
            >
              <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>👥 Community</span>
              <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
            </Link>
            <Link 
              href="/travel" 
              data-testid="link-travel" 
              className="relative text-gray-800 hover:text-primary-purple transition-all duration-300 font-semibold text-lg group"
              style={{color: '#000000', fontWeight: '700', textDecoration: 'none', display: 'block', visibility: 'visible', opacity: '1'}}
            >
              <span className="group-hover:drop-shadow-sm" style={{color: '#000000', fontWeight: '700', display: 'inline-block', visibility: 'visible'}}>🌍 Travel</span>
              <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-purple to-coral group-hover:w-full transition-all duration-300"></div>
            </Link>
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* User Switch Toggle */}
            {user && (
              <div className="bg-gradient-to-r from-primary-purple/10 via-coral/10 to-primary-purple/10 rounded-2xl p-1.5 flex shadow-inner">
                <button 
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                    activeView === 'parent' 
                      ? 'bg-white shadow-lg text-primary-purple transform scale-105' 
                      : 'text-gray-600 hover:text-primary-purple hover:bg-white/50'
                  }`}
                  onClick={() => onViewChange('parent')}
                  data-testid="button-parent-view"
                >
                  👨‍👩‍👧‍👦 Parent
                </button>
                <button 
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                    activeView === 'child' 
                      ? 'bg-white shadow-lg text-primary-purple transform scale-105' 
                      : 'text-gray-600 hover:text-primary-purple hover:bg-white/50'
                  }`}
                  onClick={() => onViewChange('child')}
                  data-testid="button-child-view"
                >
                  🧒 Child
                </button>
              </div>
            )}
            
            {user ? (
              <div className="flex items-center space-x-3">
                {/* Profile Avatar */}
                <div className="w-10 h-10 bg-gradient-to-br from-primary-purple to-coral rounded-full flex items-center justify-center shadow-lg ring-2 ring-white hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-sm font-bold" data-testid="text-user-initial">
                    U
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-800 hover:text-red-500 transition-colors font-medium"
                  onClick={() => window.location.href = "/api/logout"}
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-800 hover:text-primary-purple font-semibold"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-login"
                  style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
                >
                  Sign In
                </Button>
                {/* Start for Free CTA Button */}
                <Button 
                  className="bg-gradient-to-r from-primary-purple via-coral to-coral-pink text-white px-6 py-2.5 rounded-full font-semibold text-sm shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 hover:from-coral hover:via-primary-purple hover:to-coral-pink relative overflow-hidden group"
                  onClick={() => window.location.href = "/onboarding/age-selection"}
                  data-testid="button-start-free"
                >
                  <span className="relative z-10 flex items-center space-x-2">
                    <span>✨ Start for Free</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-sunshine-yellow/20 via-transparent to-sunshine-yellow/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="sm"
              className="lg:hidden p-2 rounded-xl hover:bg-primary-purple/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="w-6 h-6 text-gray-800" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-6 bg-white">
            <nav className="flex flex-col space-y-3">
              <Link 
                href="/" 
                data-testid="link-mobile-home" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
              >
                <span>🏠</span>
                <span>Home</span>
              </Link>
              {user && (
                <Link 
                  href="/dashboard" 
                  data-testid="link-mobile-dashboard" 
                  className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                  style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
                >
                  <span>📊</span>
                  <span>Dashboard</span>
                </Link>
              )}
              <Link 
                href="/about" 
                data-testid="link-mobile-about" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
              >
                <span>📖</span>
                <span>About</span>
              </Link>
              <Link 
                href="/pricing" 
                data-testid="link-mobile-pricing" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
              >
                <span>🔥</span>
                <span>Pricing</span>
              </Link>
              <Link 
                href="/community" 
                data-testid="link-mobile-community" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
              >
                <span>👥</span>
                <span>Community</span>
              </Link>
              <Link 
                href="/travel" 
                data-testid="link-mobile-travel" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-semibold"
                style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
              >
                <span>🌍</span>
                <span>Travel</span>
              </Link>
              
              {/* Mobile CTA Button */}
              {!user && (
                <div className="px-2 pt-4 space-y-2">
                  <Button 
                    variant="ghost" 
                    className="w-full text-gray-800 hover:text-primary-purple font-semibold"
                    onClick={() => window.location.href = "/api/login"}
                    data-testid="button-mobile-login"
                    style={{color: '#000000', fontWeight: '700', textDecoration: 'none'}}
                  >
                    Sign In
                  </Button>
                  <Button 
                    className="w-full bg-gradient-to-r from-primary-purple via-coral to-coral-pink text-white py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    onClick={() => window.location.href = "/onboarding/age-selection"}
                    data-testid="button-mobile-start-free"
                  >
                    ✨ Start for Free
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
