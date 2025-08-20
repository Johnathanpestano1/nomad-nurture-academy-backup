import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import logoMain from "@/assets/branding/logo-main.png";

interface HeaderProps {
  activeView: 'parent' | 'child';
  onViewChange: (view: 'parent' | 'child') => void;
}

export default function Header({ activeView, onViewChange }: HeaderProps) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/">
            <div className="flex items-center cursor-pointer">
              <img 
                src={logoMain} 
                alt="Nomad Nurture Academy Logo" 
                className="h-28 w-auto"
                data-testid="img-logo"
              />
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/dashboard" data-testid="link-dashboard" className="text-gray-700 hover:text-primary-purple transition-colors font-medium">
              Dashboard
            </Link>
            <Link href="/pricing" data-testid="link-pricing" className="text-gray-700 hover:text-primary-purple transition-colors font-medium">
              Pricing
            </Link>
            <Link href="/community" data-testid="link-community" className="text-gray-700 hover:text-primary-purple transition-colors font-medium">
              Community
            </Link>
            <Link href="/travel" data-testid="link-travel" className="text-gray-700 hover:text-primary-purple transition-colors font-medium">
              Travel
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            {/* User Switch Toggle */}
            {user && (
              <div className="bg-gray-100 rounded-xl p-1 flex">
                <button 
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    activeView === 'parent' 
                      ? 'bg-white shadow-sm text-primary-purple' 
                      : 'text-gray-600 hover:text-primary-purple'
                  }`}
                  onClick={() => onViewChange('parent')}
                  data-testid="button-parent-view"
                >
                  Parent
                </button>
                <button 
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    activeView === 'child' 
                      ? 'bg-white shadow-sm text-primary-purple' 
                      : 'text-gray-600 hover:text-primary-purple'
                  }`}
                  onClick={() => onViewChange('child')}
                  data-testid="button-child-view"
                >
                  Child
                </button>
              </div>
            )}
            
            {user && (
              <div className="flex items-center space-x-2">
                {/* Profile Avatar */}
                <div className="w-8 h-8 bg-primary-purple rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold" data-testid="text-user-initial">
                    U
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => window.location.href = "/api/logout"}
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-2">
              <Link href="/dashboard" data-testid="link-mobile-dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded">
                Dashboard
              </Link>
              <Link href="/pricing" data-testid="link-mobile-pricing" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded">
                Pricing
              </Link>
              <Link href="/community" data-testid="link-mobile-community" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded">
                Community
              </Link>
              <Link href="/travel" data-testid="link-mobile-travel" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded">
                Travel
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
