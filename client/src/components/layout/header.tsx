import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, User, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { User as UserType } from "@shared/schema";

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
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-logo">
              <span className="text-2xl sm:text-3xl">🌍</span>
              <span className="font-nunito font-bold text-lg sm:text-xl text-primary-purple hidden sm:block" data-testid="text-logo">
                Nomad Nurture Academy
              </span>
              <span className="font-nunito font-bold text-lg text-primary-purple sm:hidden" data-testid="text-logo-mobile">
                NNA
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-primary-purple font-medium transition-colors" data-testid="link-home">
              Home
            </Link>
            {user && (
              <Link href="/dashboard" className="text-gray-700 hover:text-primary-purple font-medium transition-colors" data-testid="link-dashboard">
                Dashboard
              </Link>
            )}
            <Link href="/about" className="text-gray-700 hover:text-primary-purple font-medium transition-colors" data-testid="link-about">
              About
            </Link>
            <Link href="/pricing" className="text-gray-700 hover:text-primary-purple font-medium transition-colors" data-testid="link-pricing">
              Pricing
            </Link>
            <Link
              href="/child-profiles"
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Child Profiles
            </Link>
            <Link
                href="/ai-dashboard"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                AI Dashboard
              </Link>
              <Link
                href="/monitoring"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Monitoring
              </Link>
          </nav>

          {/* Desktop Auth Section */}
          <div className="hidden lg:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700 max-w-[150px] truncate" data-testid="text-user-email">{user?.email || 'User'}</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  data-testid="button-logout"
                  className="border-primary-purple text-primary-purple hover:bg-primary-purple hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={handleLogin}
                    data-testid="button-login"
                    className="border-gray-300 text-gray-600 hover:bg-gray-50 font-medium px-4 py-2 rounded-xl transition-all duration-300"
                  >
                    Login
                  </Button>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/api/auth/demo-login'}
                    data-testid="button-demo-login"
                    className="border-blue-300 text-blue-600 hover:bg-blue-50 font-medium px-3 py-2 rounded-xl transition-all duration-300 text-xs"
                  >
                    Demo
                  </Button>
                </div>
                <Button 
                  onClick={() => setLocation("/onboarding/age-selection")}
                  data-testid="button-start-free"
                  className="bg-primary-purple hover:bg-primary-blue text-white font-semibold px-6 py-2 rounded-xl transition-all duration-300"
                >
                  Try for free
                </Button>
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
              <X className="w-5 h-5 text-gray-800" />
            ) : (
              <Menu className="w-5 h-5 text-gray-800" />
            )}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4 bg-white">
            <nav className="flex flex-col space-y-2">
              <Link 
                href="/" 
                data-testid="link-mobile-home" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>🏠</span>
                <span>Home</span>
              </Link>
              {user && (
                <Link 
                  href="/dashboard" 
                  data-testid="link-mobile-dashboard" 
                  className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>📊</span>
                  <span>Dashboard</span>
                </Link>
              )}
              <Link 
                href="/about" 
                data-testid="link-mobile-about" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>📖</span>
                <span>About</span>
              </Link>
              <Link 
                href="/pricing" 
                data-testid="link-mobile-pricing" 
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>🔥</span>
                <span>Pricing</span>
              </Link>
              <Link
                href="/child-profiles"
                data-testid="link-mobile-child-profiles"
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>👨‍👩‍👧‍👦</span>
                <span>Child Profiles</span>
              </Link>
              <Link
                href="/ai-dashboard"
                data-testid="link-mobile-ai-dashboard"
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>🤖</span>
                <span>AI Dashboard</span>
              </Link>
              <Link
                href="/monitoring"
                data-testid="link-mobile-monitoring"
                className="flex items-center space-x-2 px-4 py-3 text-gray-800 hover:bg-primary-purple/10 hover:text-primary-purple rounded-xl mx-2 transition-all duration-300 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>📈</span>
                <span>Monitoring</span>
              </Link>

              {/* Mobile Auth Section */}
              <div className="px-4 py-2 border-t border-gray-200 mt-4 pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span className="truncate" data-testid="text-mobile-user-email">{user?.email || 'User'}</span>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleLogout}
                      data-testid="button-mobile-logout"
                      className="w-full border-primary-purple text-primary-purple hover:bg-primary-purple hover:text-white"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLogin();
                      }}
                      data-testid="button-mobile-login"
                      className="w-full border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2 rounded-xl"
                    >
                      Login
                    </Button>
                    <Button 
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setLocation("/onboarding/age-selection");
                      }}
                      data-testid="button-mobile-start-free"
                      className="w-full bg-primary-purple hover:bg-primary-blue text-white font-semibold py-2 rounded-xl"
                    >
                      Try for free
                    </Button>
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