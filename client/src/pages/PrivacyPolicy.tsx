
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Shield, Eye, Lock, Users } from 'lucide-react';
import { useLocation } from 'wouter';

export default function PrivacyPolicy() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => window.history.back()}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
          <p className="text-muted-foreground">
            Last updated: September 3, 2025
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Our Commitment to Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              At Nomad Nurture Academy, we are committed to protecting your privacy and your child's privacy. This Privacy Policy explains how we collect, use, and protect your information when you use our educational platform.
            </p>
            <p>
              We are fully compliant with COPPA (Children's Online Privacy Protection Act), GDPR (General Data Protection Regulation), and other applicable privacy laws.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Information We Collect
            </CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Account Information</h4>
                <ul className="list-disc pl-6">
                  <li>Parent/guardian contact information (name, email)</li>
                  <li>Child's first name and age (no full names or personal identifiers)</li>
                  <li>Educational preferences and learning goals</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Learning Data</h4>
                <ul className="list-disc pl-6">
                  <li>Learning progress and assessment results</li>
                  <li>Activity completion and engagement metrics</li>
                  <li>AI interaction logs (anonymized for safety and improvement)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Technical Information</h4>
                <ul className="list-disc pl-6">
                  <li>Device type and operating system (for compatibility)</li>
                  <li>Usage patterns (to improve the service)</li>
                  <li>Error logs (to fix technical issues)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              How We Use Your Information
            </CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Educational Purposes</h4>
                <ul className="list-disc pl-6">
                  <li>Personalizing learning experiences for your child</li>
                  <li>Tracking educational progress and providing insights</li>
                  <li>Generating age-appropriate content and assessments</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Service Improvement</h4>
                <ul className="list-disc pl-6">
                  <li>Improving our AI models and educational content</li>
                  <li>Fixing bugs and technical issues</li>
                  <li>Developing new features and capabilities</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Communication</h4>
                <ul className="list-disc pl-6">
                  <li>Sending important service updates and notifications</li>
                  <li>Providing customer support</li>
                  <li>Sharing educational tips and resources (with your consent)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Information Sharing
            </CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">We Never Share Personal Information</h4>
                <p>We do not sell, trade, or rent your personal information to third parties. Your child's learning data is never shared publicly.</p>
              </div>
              <div>
                <h4 className="font-semibold">Service Providers</h4>
                <p>We may share information with trusted service providers who help us operate our platform (e.g., cloud hosting, payment processing) under strict confidentiality agreements.</p>
              </div>
              <div>
                <h4 className="font-semibold">Legal Requirements</h4>
                <p>We may disclose information when required by law or to protect the safety of our users.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>COPPA Compliance</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              Our service is designed with children's privacy in mind and complies with COPPA requirements:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Parental consent is required for all accounts</li>
              <li>We collect minimal information necessary for educational purposes</li>
              <li>Parents can review, modify, or delete their child's information at any time</li>
              <li>No behavioral advertising is directed at children</li>
              <li>All data sharing is controlled by parental privacy settings</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Data Security</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              We implement industry-standard security measures to protect your information:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Encrypted data transmission and storage</li>
              <li>Regular security audits and updates</li>
              <li>Limited access to personal data on a need-to-know basis</li>
              <li>Secure payment processing through Stripe</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Your Rights</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>Access and review your child's information</li>
              <li>Correct or update any inaccurate information</li>
              <li>Delete your child's account and associated data</li>
              <li>Export your child's learning portfolio</li>
              <li>Opt out of non-essential communications</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Data Retention</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p>
              We retain your information only as long as necessary to provide our services or as required by law. When you delete an account, we remove personal information within 30 days, though some anonymized learning data may be retained for service improvement.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Changes to This Policy</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any material changes by email or through a prominent notice on our platform.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Contact Us</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:privacy@nomadnurtureacademy.com" className="text-primary hover:underline">
                privacy@nomadnurtureacademy.com
              </a>
            </p>
            <p className="mt-2">
              For data protection requests or concerns, contact our Data Protection Officer at{' '}
              <a href="mailto:dpo@nomadnurtureacademy.com" className="text-primary hover:underline">
                dpo@nomadnurtureacademy.com
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
