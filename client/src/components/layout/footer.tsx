import { Globe } from "lucide-react";
import { Link } from "wouter";
import logoMain from "@/assets/branding/logo-main-new.png";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="mb-6">
              <img 
                src={logoMain} 
                alt="Nomad Nurture Academy Logo" 
                className="h-40 w-auto mb-4"
                data-testid="img-footer-logo"
              />
            </div>
            <p className="text-gray-300 text-base leading-relaxed mb-4 max-w-sm" data-testid="text-footer-description">
              Empowering worldschooling families with comprehensive, global education solutions.
            </p>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-platform">Platform</h4>
            <ul className="space-y-2">
              <li><Link href="/curriculum" className="text-gray-400 hover:text-white transition-colors" data-testid="link-curriculum">Curriculum</Link></li>
              <li><Link href="/learning-paths" className="text-gray-400 hover:text-white transition-colors" data-testid="link-learning-paths">Learning Paths</Link></li>
              <li><Link href="/assessment" className="text-gray-400 hover:text-white transition-colors" data-testid="link-assessment">Assessment</Link></li>
              <li><Link href="/reports" className="text-gray-400 hover:text-white transition-colors" data-testid="link-reports">Reports</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-community">Community</h4>
            <ul className="space-y-2">
              <li><Link href="/community" className="text-gray-400 hover:text-white transition-colors" data-testid="link-forums">Forums</Link></li>
              <li><Link href="/events" className="text-gray-400 hover:text-white transition-colors" data-testid="link-events">Local Events</Link></li>
              <li><Link href="/resources" className="text-gray-400 hover:text-white transition-colors" data-testid="link-resources">Resource Library</Link></li>
              <li><Link href="/stories" className="text-gray-400 hover:text-white transition-colors" data-testid="link-stories">Success Stories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-support">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/help" className="text-gray-400 hover:text-white transition-colors" data-testid="link-help">Help Center</Link></li>
              <li><Link href="/getting-started" className="text-gray-400 hover:text-white transition-colors" data-testid="link-getting-started">Getting Started</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-white transition-colors" data-testid="link-contact">Contact Us</Link></li>
              <li><Link href="/terms" className="text-gray-400 hover:text-white transition-colors" data-testid="link-terms">Terms of Service</Link></li>
              <li><Link href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors" data-testid="link-privacy">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400" data-testid="text-copyright">
            &copy; 2024 Nomad Nurture Academy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
