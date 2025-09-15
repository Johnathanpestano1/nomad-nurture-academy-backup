import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertContactMessageSchema } from "@shared/schema";
import { Link } from "wouter";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, Briefcase, Users, Building2, ArrowLeft } from "lucide-react";

const contactFormSchema = insertContactMessageSchema.extend({
  inquiryType: z.enum(["partnership", "media", "educational", "integration", "investment", "general"], {
    required_error: "Please select an inquiry type"
  }),
  timeline: z.enum(["urgent", "soon", "flexible"], {
    required_error: "Please select a timeline"
  }),
  contactPreference: z.enum(["email", "phone", "video_call"], {
    required_error: "Please select a contact preference"
  })
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      companyOrganization: "",
      roleTitle: "",
      subject: "",
      message: "",
      inquiryType: "general",
      contactPreference: "email",
      timeline: "flexible"
    }
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    
    try {
      const response = await apiRequest('POST', '/api/contact', data);
      const result = await response.json();
      
      if (result.success) {
        setSubmitted(true);
        form.reset();
        toast({
          title: "Business inquiry sent successfully! 💼",
          description: "We've received your inquiry and our business team will get back to you soon.",
        });
      } else {
        throw new Error('Failed to send message');
      }
    } catch (error: any) {
      console.error('Contact form error:', error);
      toast({
        title: "Failed to send message",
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Inquiry Sent!</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Thank you for your business inquiry. Our team will review your message and get back to you within 48 hours.
            </p>
            <div className="space-y-3">
              <Button 
                asChild
                className="w-full"
                data-testid="button-go-to-about"
              >
                <Link href="/about">
                  Learn More About Us
                </Link>
              </Button>
              <Button 
                onClick={() => setSubmitted(false)}
                variant="outline"
                className="w-full"
                data-testid="button-send-another"
              >
                Submit Another Inquiry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <Button 
              asChild
              variant="ghost"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
              data-testid="button-back-home"
            >
              <Link href="/">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-page-title">
              Partner With Us
            </h1>
            <p className="mt-2 text-lg text-gray-600 dark:text-gray-300" data-testid="text-page-description">
              Interested in partnering with Nomad Nurture Academy? Let's explore opportunities together.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-white dark:bg-gray-800 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary-purple" data-testid="text-contact-info-title">
                  <Briefcase className="w-5 h-5" />
                  Business Inquiries
                </CardTitle>
                <CardDescription data-testid="text-contact-info-description">
                  Connect with our business development team to explore partnership opportunities and collaborations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3" data-testid="contact-info-email">
                  <Mail className="w-5 h-5 text-primary-purple mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Email</p>
                    <p className="text-gray-600 dark:text-gray-300">partnerships@nomadnature.academy</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3" data-testid="contact-info-hours">
                  <Clock className="w-5 h-5 text-primary-purple mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Response Time</p>
                    <p className="text-gray-600 dark:text-gray-300">Within 48 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3" data-testid="contact-info-opportunities">
                  <Users className="w-5 h-5 text-primary-purple mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Opportunities</p>
                    <ul className="text-gray-600 dark:text-gray-300 text-sm space-y-1">
                      <li>• Strategic partnerships</li>
                      <li>• Educational collaborations</li>
                      <li>• Platform integrations</li>
                      <li>• Media & press inquiries</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary-purple/10 to-accent-teal/10 border-primary-purple/20">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-inquiry-types-title">
                  Inquiry Types
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2" data-testid="inquiry-partnership">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Partnership:</strong> Strategic business partnerships</span>
                  </div>
                  <div className="flex items-center gap-2" data-testid="inquiry-media">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Media:</strong> Press, interviews, content collaboration</span>
                  </div>
                  <div className="flex items-center gap-2" data-testid="inquiry-educational">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Educational:</strong> Institutional partnerships</span>
                  </div>
                  <div className="flex items-center gap-2" data-testid="inquiry-integration">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <span className="text-gray-700 dark:text-gray-300"><strong>Integration:</strong> API and platform integrations</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="bg-white dark:bg-gray-800 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl text-gray-900 dark:text-white" data-testid="text-form-title">
                  Submit Business Inquiry
                </CardTitle>
                <CardDescription data-testid="text-form-description">
                  Tell us about your business goals and how we can work together. We'll connect you with the right team member.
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
                                data-testid="input-name"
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
                            <FormLabel>Business Email *</FormLabel>
                            <FormControl>
                              <Input 
                                type="email"
                                placeholder="your.email@company.com" 
                                {...field}
                                data-testid="input-email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Company and Role Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="companyOrganization"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Company/Organization</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Your company or organization" 
                                {...field}
                                value={field.value || ""}
                                data-testid="input-company"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="roleTitle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Role/Title</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="CEO, Business Development, etc." 
                                {...field}
                                value={field.value || ""}
                                data-testid="input-role"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Subject and Inquiry Type Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject *</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Brief description of your business inquiry" 
                                {...field}
                                data-testid="input-subject"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="inquiryType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Inquiry Type *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-inquiry-type">
                                  <SelectValue placeholder="Select inquiry type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="partnership" data-testid="inquiry-option-partnership">
                                  Partnership - Strategic collaboration
                                </SelectItem>
                                <SelectItem value="media" data-testid="inquiry-option-media">
                                  Media - Press & content opportunities
                                </SelectItem>
                                <SelectItem value="educational" data-testid="inquiry-option-educational">
                                  Educational - Institutional partnerships
                                </SelectItem>
                                <SelectItem value="integration" data-testid="inquiry-option-integration">
                                  Integration - API & platform connections
                                </SelectItem>
                                <SelectItem value="investment" data-testid="inquiry-option-investment">
                                  Investment - Funding opportunities
                                </SelectItem>
                                <SelectItem value="general" data-testid="inquiry-option-general">
                                  General - Other business inquiries
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Contact Preference and Timeline Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="contactPreference"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Preferred Contact Method *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-contact-preference">
                                  <SelectValue placeholder="How to contact you" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="email" data-testid="contact-option-email">
                                  Email - Written communication
                                </SelectItem>
                                <SelectItem value="phone" data-testid="contact-option-phone">
                                  Phone - Call discussion
                                </SelectItem>
                                <SelectItem value="video_call" data-testid="contact-option-video">
                                  Video Call - Online meeting
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="timeline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Timeline *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-timeline">
                                  <SelectValue placeholder="When to connect" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="urgent" data-testid="timeline-option-urgent">
                                  Urgent - This week
                                </SelectItem>
                                <SelectItem value="soon" data-testid="timeline-option-soon">
                                  Soon - Within 2 weeks
                                </SelectItem>
                                <SelectItem value="flexible" data-testid="timeline-option-flexible">
                                  Flexible - No rush
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Business Message */}
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Inquiry Details *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Tell us about your business goals, collaboration interests, partnership ideas, or how we can work together..."
                              className="min-h-[150px] resize-none"
                              {...field}
                              data-testid="textarea-message"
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
                      data-testid="button-submit"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                          Submitting Inquiry...
                        </>
                      ) : (
                        <>
                          <Briefcase className="w-4 h-4 mr-2" />
                          Submit Business Inquiry
                        </>
                      )}
                    </Button>

                    {/* Form Errors */}
                    {Object.keys(form.formState.errors).length > 0 && (
                      <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-md" data-testid="form-errors">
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
    </div>
  );
}