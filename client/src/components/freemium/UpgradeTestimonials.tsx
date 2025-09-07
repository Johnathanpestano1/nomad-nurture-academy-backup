import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote } from 'lucide-react';

interface Testimonial {
  id: string;
  name: string;
  location: string;
  children: string;
  quote: string;
  rating: number;
  verified: boolean;
}

const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    location: 'Thailand → Malaysia',
    children: '2 kids (ages 7, 9)',
    quote: 'We upgraded after the first week. Unlimited learning means no more "sorry honey, we hit our limit" moments. Best investment for our worldschooling journey!',
    rating: 5,
    verified: true
  },
  {
    id: '2', 
    name: 'Marcus Rodriguez',
    location: 'Mexico → Guatemala',
    children: '3 kids (ages 5, 8, 11)',
    quote: 'The AI adapts to each location we visit. My kids learned about Mayan culture while exploring ruins. Worth every penny for the educational flexibility.',
    rating: 5,
    verified: true
  },
  {
    id: '3',
    name: 'Emma Thompson',
    location: 'Portugal → Spain',
    children: '1 kid (age 6)',
    quote: 'Started with Explorer, upgraded within days. Seeing my daughter excited about learning every morning? Priceless. The AI makes education fun.',
    rating: 5,
    verified: true
  }
];

const stats = [
  { label: 'Active families', value: '2,000+' },
  { label: 'Countries covered', value: '45+' },
  { label: 'Learning activities completed', value: '50,000+' },
  { label: 'Average satisfaction', value: '4.9/5⭐' }
];

interface UpgradeTestimonialsProps {
  variant?: 'compact' | 'full';
  className?: string;
}

export const UpgradeTestimonials: React.FC<UpgradeTestimonialsProps> = ({
  variant = 'compact',
  className = ''
}) => {
  if (variant === 'compact') {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 text-center">
          {stats.slice(0, 2).map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-xl font-bold text-purple-600">{stat.value}</div>
              <div className="text-xs text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Featured Testimonial */}
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Quote className="w-5 h-5 text-purple-500 shrink-0 mt-1" />
              <div className="space-y-2">
                <p className="text-sm italic text-gray-700">
                  "{testimonials[0].quote}"
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex text-yellow-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-gray-600">
                    {testimonials[0].name}, {testimonials[0].location}
                  </span>
                  {testimonials[0].verified && (
                    <Badge variant="outline" className="text-xs">✓ Verified</Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {stats.map((stat, idx) => (
          <div key={idx} className="space-y-1">
            <div className="text-2xl font-bold text-purple-600">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Testimonials */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-center text-gray-800">
          What worldschooling families say:
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.slice(0, 2).map((testimonial) => (
            <Card key={testimonial.id} className="border-purple-200 bg-purple-50">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex text-yellow-400">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  
                  <p className="text-sm italic text-gray-700">
                    "{testimonial.quote}"
                  </p>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{testimonial.name}</span>
                      {testimonial.verified && (
                        <Badge variant="outline" className="text-xs">✓ Verified</Badge>
                      )}
                    </div>
                    <div className="text-xs text-gray-600">
                      {testimonial.location} • {testimonial.children}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};