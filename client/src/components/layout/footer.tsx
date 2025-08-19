import { Globe } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-coral p-2 rounded-xl">
                <Globe className="text-white w-6 h-6" />
              </div>
              <div>
                <h3 className="font-nunito font-bold text-xl" data-testid="text-footer-brand">Nomad Nurture</h3>
                <p className="text-sm text-gray-400" data-testid="text-footer-tagline">Academy</p>
              </div>
            </div>
            <p className="text-gray-400 mb-4" data-testid="text-footer-description">
              Empowering worldschooling families with comprehensive, global education solutions.
            </p>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-platform">Platform</h4>
            <ul className="space-y-2">
              <li><Link href="/curriculum" data-testid="link-curriculum"><a className="text-gray-400 hover:text-white transition-colors">Curriculum</a></Link></li>
              <li><Link href="/learning-paths" data-testid="link-learning-paths"><a className="text-gray-400 hover:text-white transition-colors">Learning Paths</a></Link></li>
              <li><Link href="/assessment" data-testid="link-assessment"><a className="text-gray-400 hover:text-white transition-colors">Assessment</a></Link></li>
              <li><Link href="/reports" data-testid="link-reports"><a className="text-gray-400 hover:text-white transition-colors">Reports</a></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-community">Community</h4>
            <ul className="space-y-2">
              <li><Link href="/community" data-testid="link-forums"><a className="text-gray-400 hover:text-white transition-colors">Forums</a></Link></li>
              <li><Link href="/events" data-testid="link-events"><a className="text-gray-400 hover:text-white transition-colors">Local Events</a></Link></li>
              <li><Link href="/resources" data-testid="link-resources"><a className="text-gray-400 hover:text-white transition-colors">Resource Library</a></Link></li>
              <li><Link href="/stories" data-testid="link-stories"><a className="text-gray-400 hover:text-white transition-colors">Success Stories</a></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-nunito font-bold text-lg mb-4" data-testid="text-footer-support">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/help" data-testid="link-help"><a className="text-gray-400 hover:text-white transition-colors">Help Center</a></Link></li>
              <li><Link href="/getting-started" data-testid="link-getting-started"><a className="text-gray-400 hover:text-white transition-colors">Getting Started</a></Link></li>
              <li><Link href="/contact" data-testid="link-contact"><a className="text-gray-400 hover:text-white transition-colors">Contact Us</a></Link></li>
              <li><Link href="/privacy" data-testid="link-privacy"><a className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></Link></li>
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
