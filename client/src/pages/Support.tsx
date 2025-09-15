import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { 
  Mail, 
  Phone, 
  Clock, 
  CheckCircle, 
  ArrowLeft, 
  LifeBuoy, 
  MessageCircle, 
  Book,
  Users,
  Settings,
  CreditCard,
  Shield,
  Globe,
  HelpCircle
} from "lucide-react";
import { SEOMeta } from "@/components/SEOMeta";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

const supportFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  category: z.enum(["technical", "billing", "account", "curriculum", "feature", "other"], {
    required_error: "Please select a support category"
  }),
  priority: z.enum(["low", "medium", "high", "urgent"], {
    required_error: "Please select priority level"
  }),
  message: z.string().min(20, "Message must be at least 20 characters"),
});

type SupportFormData = z.infer<typeof supportFormSchema>;

export default function Support() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<SupportFormData>({
    resolver: zodResolver(supportFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      category: "general" as any,
      priority: "medium",
      message: "",
    }
  });

  const onSubmit = async (data: SupportFormData) => {
    setIsSubmitting(true);
    
    try {
      const response = await apiRequest('POST', '/api/support', data);
      const result = await response.json();
      
      if (result.success) {
        setSubmitted(true);
        form.reset();
        toast({
          title: "Support ticket created! 🎫",
          description: "We've received your request and will get back to you soon.",
        });
      } else {
        throw new Error('Failed to send support request');
      }
    } catch (error: any) {
      console.error('Support form error:', error);
      toast({
        title: "Failed to send support request",
        description: error.message || "Please try again or contact us directly.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="text-center p-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2" data-testid="text-ticket-created">Support Ticket Created!</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6" data-testid="text-ticket-description">
              Thank you for contacting us. We've received your support request and will get back to you within 24 hours.
            </p>
            <div className="space-y-3">
              <Button 
                asChild
                className="w-full"
                data-testid="button-go-to-help"
              >
                <Link href="/help">
                  Browse Help Center
                </Link>
              </Button>
              <Button 
                onClick={() => setSubmitted(false)}
                variant="outline"
                className="w-full"
                data-testid="button-new-ticket"
              >
                Submit Another Ticket
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      <SEOMeta
        title="Customer Support | Nomad Nurture Academy - Get Help with Your Worldschooling Journey"
        description="Need help with your worldschooling platform? Get support for technical issues, billing questions, curriculum guidance, and more from our dedicated team."
        keywords="worldschooling support, customer service, technical help, billing support, curriculum assistance, nomad education help"
        ogTitle="Customer Support - Nomad Nurture Academy"
        ogDescription="Get expert help with your worldschooling journey. Our support team is here to help with technical issues, billing, curriculum, and more."
      />

      <div className="relative z-10">
        <Header activeView="parent" onViewChange={() => {}} />

        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center">
              <div className="flex items-center justify-center mb-6">
                <LifeBuoy className="w-16 h-16 text-sunshine-yellow" />
              </div>
              <h1 className="font-nunito font-bold text-4xl sm:text-5xl lg:text-6xl mb-6" data-testid="text-support-title">
                We're Here to Help
              </h1>
              <p className="text-xl sm:text-2xl opacity-95 max-w-3xl mx-auto leading-relaxed" data-testid="text-support-subtitle">
                Get the support you need for your worldschooling journey. Our team is dedicated to helping families succeed with our platform.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Support Options */}
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-nunito font-bold text-3xl lg:text-4xl text-gray-900 mb-4" data-testid="text-quick-help-title">
                Quick Help Options
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-quick-help-description">
                Find the help you need faster with these common support options
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-help-center">
                <CardContent className="p-6 text-center">
                  <Book className="w-12 h-12 text-primary-purple mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Help Center</h3>
                  <p className="text-gray-600 mb-4">Browse our comprehensive FAQ and documentation</p>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/help">Browse Help Center</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer" data-testid="card-getting-started">
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 text-ocean-teal mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Getting Started</h3>
                  <p className="text-gray-600 mb-4">New to the platform? Start here for setup guides</p>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/getting-started">Get Started Guide</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow" data-testid="card-direct-support">
                <CardContent className="p-6 text-center">
                  <MessageCircle className="w-12 h-12 text-coral-pink mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">Direct Support</h3>
                  <p className="text-gray-600 mb-4">Need personal assistance? Contact our support team</p>
                  <p className="text-sm text-gray-500">Form below ↓</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Support Information & Form */}
        <section className="pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Support Information */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="bg-white shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary-purple" data-testid="text-support-info-title">
                      <LifeBuoy className="w-5 h-5" />
                      Support Information
                    </CardTitle>
                    <CardDescription data-testid="text-support-info-description">
                      Our dedicated support team is here to help with all your worldschooling needs.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-3" data-testid="support-info-email">
                      <Mail className="w-5 h-5 text-primary-purple mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">Email Support</p>
                        <p className="text-gray-600">support@nomadnature.academy</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3" data-testid="support-info-hours">
                      <Clock className="w-5 h-5 text-primary-purple mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">Response Time</p>
                        <p className="text-gray-600">Within 24 hours</p>
                        <p className="text-sm text-gray-500">Urgent issues: 4 hours</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3" data-testid="support-info-availability">
                      <Globe className="w-5 h-5 text-primary-purple mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">Global Support</p>
                        <p className="text-gray-600">Available worldwide</p>
                        <p className="text-sm text-gray-500">All time zones covered</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-primary-purple/10 to-accent-teal/10 border-primary-purple/20">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-3" data-testid="text-support-categories-title">
                      Support Categories
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2" data-testid="category-technical">
                        <Settings className="w-4 h-4 text-primary-purple" />
                        <span><strong>Technical:</strong> Platform issues, bugs, connectivity</span>
                      </div>
                      <div className="flex items-center gap-2" data-testid="category-billing">
                        <CreditCard className="w-4 h-4 text-green-500" />
                        <span><strong>Billing:</strong> Subscriptions, payments, invoices</span>
                      </div>
                      <div className="flex items-center gap-2" data-testid="category-curriculum">
                        <Book className="w-4 h-4 text-ocean-teal" />
                        <span><strong>Curriculum:</strong> Learning content, assessments</span>
                      </div>
                      <div className="flex items-center gap-2" data-testid="category-account">
                        <Shield className="w-4 h-4 text-coral-pink" />
                        <span><strong>Account:</strong> Profile, settings, data management</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Support Form */}
              <div className="lg:col-span-2">
                <Card className="bg-white shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-2xl text-gray-900" data-testid="text-support-form-title">
                      Submit Support Ticket
                    </CardTitle>
                    <CardDescription data-testid="text-support-form-description">
                      Describe your issue and we'll get back to you as soon as possible.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        
                        {/* Name and Email Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Full Name *</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Your full name" 
                                    {...field}
                                    data-testid="input-support-name"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email Address *</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="email"
                                    placeholder="your.email@example.com" 
                                    {...field}
                                    data-testid="input-support-email"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Subject */}
                        <FormField
                          control={form.control}
                          name="subject"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subject *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Brief description of your issue" 
                                  {...field}
                                  data-testid="input-support-subject"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Category and Priority Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Category *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-support-category">
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="technical" data-testid="category-option-technical">
                                      Technical Issues
                                    </SelectItem>
                                    <SelectItem value="billing" data-testid="category-option-billing">
                                      Billing & Payments
                                    </SelectItem>
                                    <SelectItem value="account" data-testid="category-option-account">
                                      Account & Profile
                                    </SelectItem>
                                    <SelectItem value="curriculum" data-testid="category-option-curriculum">
                                      Curriculum & Content
                                    </SelectItem>
                                    <SelectItem value="feature" data-testid="category-option-feature">
                                      Feature Request
                                    </SelectItem>
                                    <SelectItem value="other" data-testid="category-option-other">
                                      Other
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="priority"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Priority *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-support-priority">
                                      <SelectValue placeholder="Select priority" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="low" data-testid="priority-option-low">
                                      Low - General inquiry
                                    </SelectItem>
                                    <SelectItem value="medium" data-testid="priority-option-medium">
                                      Medium - Moderate issue
                                    </SelectItem>
                                    <SelectItem value="high" data-testid="priority-option-high">
                                      High - Important issue
                                    </SelectItem>
                                    <SelectItem value="urgent" data-testid="priority-option-urgent">
                                      Urgent - Critical problem
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Message */}
                        <FormField
                          control={form.control}
                          name="message"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Message *</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Please describe your issue in detail. Include any error messages, steps you took, and what you were trying to accomplish..."
                                  className="min-h-[150px] resize-none"
                                  {...field}
                                  data-testid="textarea-support-message"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Submit Button */}
                        <Button 
                          type="submit" 
                          size="lg"
                          disabled={isSubmitting}
                          className="w-full bg-primary-purple hover:bg-primary-purple/90 text-white"
                          data-testid="button-submit-support"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                              Submitting Ticket...
                            </>
                          ) : (
                            <>
                              <LifeBuoy className="w-4 h-4 mr-2" />
                              Submit Support Ticket
                            </>
                          )}
                        </Button>

                        {/* Form Errors */}
                        {Object.keys(form.formState.errors).length > 0 && (
                          <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md" data-testid="form-errors">
                            Please check the form for errors and try again.
                          </div>
                        )}
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}