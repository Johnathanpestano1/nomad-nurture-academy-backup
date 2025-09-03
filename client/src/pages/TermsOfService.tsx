
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function TermsOfService() {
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
          <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
          <p className="text-muted-foreground">
            Last updated: September 3, 2025
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Agreement to Terms</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              Welcome to Nomad Nurture Academy. By accessing or using our service, you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, then you may not access the service.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Service Description</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              Nomad Nurture Academy provides educational services designed for worldschooling families with children aged 2-12. Our platform includes:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Age-appropriate curriculum aligned with global educational standards</li>
              <li>AI-powered learning companions and tutoring</li>
              <li>Assessment and progress tracking tools</li>
              <li>Parent dashboards and analytics</li>
              <li>Community forums and resources</li>
              <li>Offline-capable learning materials</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>User Accounts and Responsibilities</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Account Creation</h4>
                <p>You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials.</p>
              </div>
              <div>
                <h4 className="font-semibold">Child Safety</h4>
                <p>Parents and guardians are responsible for supervising their children's use of the platform. All interactions are designed to be safe and age-appropriate.</p>
              </div>
              <div>
                <h4 className="font-semibold">Acceptable Use</h4>
                <p>You agree to use the service only for lawful educational purposes and in accordance with these Terms.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Subscription and Billing</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Subscription Plans</h4>
                <p>We offer both free (Explorer) and paid (Global Citizen) subscription tiers. Paid subscriptions are billed according to the selected billing cycle.</p>
              </div>
              <div>
                <h4 className="font-semibold">Refund Policy</h4>
                <p>We offer a 7-day money-back guarantee for new subscriptions. Refunds are processed to the original payment method.</p>
              </div>
              <div>
                <h4 className="font-semibold">Cancellation</h4>
                <p>You may cancel your subscription at any time. Cancellation takes effect at the end of your current billing period.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Intellectual Property</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              All content, features, and functionality of the service are owned by Nomad Nurture Academy and are protected by international copyright, trademark, and other intellectual property laws.
            </p>
            <p>
              User-generated content remains the property of the user, but you grant us a license to use, display, and distribute such content within the platform.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Limitation of Liability</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p className="mb-4">
              In no event shall Nomad Nurture Academy be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Changes to Terms</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p>
              We reserve the right to modify these Terms at any time. We will notify users of any material changes via email or through the platform. Your continued use of the service after changes constitutes acceptance of the new Terms.
            </p>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              If you have any questions about these Terms of Service, please contact us at{' '}
              <a href="mailto:legal@nomadnurtureacademy.com" className="text-primary hover:underline">
                legal@nomadnurtureacademy.com
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
