import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, User, LogOut, Globe } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { User as UserType } from "@shared/schema";
import { FeltButton } from '@/components/ui/felt-components';

export default function Header({ activeView, onViewChange }: {
  activeView: 'parent' | 'child';
  onViewChange: (view: 'parent' | 'child') => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogin = () => {
    // Try Replit auth first, fallback to demo auth
    try {
      window.location.href = '/api/auth/demo-login';
    } catch (error) {
      console.log("Replit auth unavailable, using demo login");
      window.location.href = '/api/auth/demo-login';
    }
  };

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const handleStartFree = () => {
    setMobileMenuOpen(false);
    setLocation("/onboarding");
  };

  return (
    <header className="bg-felt-cream shadow-felt-soft border-b-2 border-dashed border-felt-earth/20 relative">
      <div className="absolute inset-0 bg-felt-texture opacity-20"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-logo">
              <div className="w-10 h-10 bg-felt-sunset rounded-xl flex items-center justify-center shadow-felt-soft border-2 border-dashed border-felt-sunset/30">
                <Globe className="h-6 w-6 text-white" />
              </div>
              <span className="font-child-friendly font-bold text-lg sm:text-xl text-felt-coffee hidden sm:block" data-testid="text-logo">
                Nomad Nurture Academy
              </span>
              <span className="font-child-friendly font-bold text-lg text-felt-coffee sm:hidden" data-testid="text-logo-mobile">
                NNA
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link href="/" className="text-felt-coffee/70 hover:text-felt-coffee font-parent font-medium transition-colors duration-200" data-testid="link-home">
              Home
            </Link>
            {user && (
              <Link href="/dashboard" className="text-felt-coffee/70 hover:text-felt-coffee font-parent font-medium transition-colors duration-200" data-testid="link-dashboard">
                Dashboard
              </Link>
            )}
            <Link href="/about" className="text-felt-coffee/70 hover:text-felt-coffee font-parent font-medium transition-colors duration-200" data-testid="link-about">
              About
            </Link>
            <Link href="/pricing" className="text-felt-coffee/70 hover:text-felt-coffee font-parent font-medium transition-colors duration-200" data-testid="link-pricing">
              Pricing
            </Link>
          </nav>

          {/* Desktop Auth Section */}
          <div className="hidden lg:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-felt-coffee" />
                  <span className="text-sm text-felt-coffee max-w-[150px] truncate" data-testid="text-user-email">{user?.email || 'User'}</span>
                </div>
                <FeltButton
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  data-testid="button-logout"
                  feltColor="earth"
                  className="border-felt-earth text-felt-earth hover:bg-felt-earth hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </FeltButton>
              </div>
            ) : (
              <>
                <FeltButton
                  variant="outline"
                  size="sm"
                  onClick={handleLogin}
                  data-testid="button-login"
                  feltColor="earth"
                  className="border-felt-earth text-felt-earth hover:bg-felt-earth hover:text-white"
                >
                  Login
                </FeltButton>
                <FeltButton
                  onClick={() => setLocation("/onboarding/age-selection")}
                  data-testid="button-start-free"
                  feltColor="sunset"
                  className="bg-felt-sunset hover:bg-felt-sunset/80 text-white font-semibold"
                >
                  Try for free
                </FeltButton>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden p-2 rounded-xl hover:bg-primary-purple/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-felt-coffee" />
            ) : (
              <Menu className="w-5 h-5 text-felt-coffee" />
            )}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4 bg-felt-cream">
            <nav className="flex flex-col space-y-2">
              <Link
                href="/"
                data-testid="link-mobile-home"
                className="flex items-center space-x-2 px-4 py-3 text-felt-coffee hover:bg-felt-earth/20 hover:text-felt-coffee rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>🏠</span>
                <span>Home</span>
              </Link>
              {user && (
                <Link
                  href="/dashboard"
                  data-testid="link-mobile-dashboard"
                  className="flex items-center space-x-2 px-4 py-3 text-felt-coffee hover:bg-felt-earth/20 hover:text-felt-coffee rounded-xl mx-2 transition-all duration-300 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>📊</span>
                  <span>Dashboard</span>
                </Link>
              )}
              <Link
                href="/about"
                data-testid="link-mobile-about"
                className="flex items-center space-x-2 px-4 py-3 text-felt-coffee hover:bg-felt-earth/20 hover:text-felt-coffee rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>📖</span>
                <span>About</span>
              </Link>
              <Link
                href="/pricing"
                data-testid="link-mobile-pricing"
                className="flex items-center space-x-2 px-4 py-3 text-felt-coffee hover:bg-felt-earth/20 hover:text-felt-coffee rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>🔥</span>
                <span>Pricing</span>
              </Link>

              {/* Mobile Auth Section */}
              <div className="px-4 py-2 border-t border-gray-200 mt-4 pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-felt-coffee">
                      <User className="w-4 h-4" />
                      <span className="truncate" data-testid="text-mobile-user-email">{user?.email || 'User'}</span>
                    </div>
                    <FeltButton
                      variant="outline"
                      size="sm"
                      onClick={handleLogout}
                      data-testid="button-mobile-logout"
                      feltColor="earth"
                      className="w-full border-felt-earth text-felt-earth hover:bg-felt-earth hover:text-white"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </FeltButton>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FeltButton
                      variant="outline"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLogin();
                      }}
                      data-testid="button-mobile-login"
                      feltColor="earth"
                      className="w-full border-felt-earth text-felt-earth hover:bg-felt-earth hover:text-white"
                    >
                      Login
                    </FeltButton>
                    <FeltButton
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setLocation("/onboarding/age-selection");
                      }}
                      data-testid="button-mobile-start-free"
                      feltColor="sunset"
                      className="w-full bg-felt-sunset hover:bg-felt-sunset/80 text-white font-semibold"
                    >
                      Try for free
                    </FeltButton>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}