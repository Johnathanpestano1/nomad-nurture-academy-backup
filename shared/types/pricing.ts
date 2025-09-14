// Pricing configuration for Nomad Nurture Academy
export interface PricingPlan {
  id: 'free' | 'premium' | 'family';
  name: string;
  description: string;
  features: string[];
  monthlyPrice: number; // per child in cents
  isFreeTier: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
  // Legacy database mapping - for backward compatibility
  legacyDbId?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Explorer',
    description: 'Start exploring—always free',
    features: [
      'Basic curriculum access',
      'Learning activities & games',
      'Progress tracking',
      'Community forum access',
      'Email support'
    ],
    monthlyPrice: 0,
    isFreeTier: true,
    legacyDbId: 'explorer' // For database compatibility
  },
  {
    id: 'premium',
    name: 'Global Citizen',
    description: 'Everything you need for worldschooling',
    features: [
      'Everything in Explorer',
      'Unlimited AI companion access',
      'Voice learning & conversations',
      'Full curriculum library',
      'Adaptive assessments',
      'Advanced analytics',
      'Offline learning mode (up to 30 days)',
      'Portfolio exports',
      'Priority support'
    ],
    monthlyPrice: 3750, // $37.50 in cents
    isFreeTier: false,
    stripeProductId: 'prod_global_citizen',
    stripePriceId: 'price_global_citizen_monthly',
    legacyDbId: 'global_citizen' // For database compatibility
  },
  {
    id: 'family',
    name: 'Family Plan',
    description: 'Enterprise solution for larger families',
    features: [
      'Everything in Global Citizen',
      'Unlimited children',
      'Advanced parental controls',
      'Custom curriculum planning',
      'Priority support',
      'Dedicated account manager'
    ],
    monthlyPrice: 9900, // $99.00 in cents
    isFreeTier: false,
    stripeProductId: 'prod_family_plan',
    stripePriceId: 'price_family_monthly',
    legacyDbId: 'family' // For database compatibility
  }
];

// Sibling discount calculator
export function calculateSiblingDiscount(childrenCount: number): number {
  if (childrenCount <= 1) return 0;
  const discount = Math.min((childrenCount - 1) * 5, 20); // 5% per additional child, max 20%
  return discount;
}

export function calculateTotalPrice(childrenCount: number, basePrice: number): number {
  const discount = calculateSiblingDiscount(childrenCount);
  const totalBeforeDiscount = childrenCount * basePrice;
  return Math.round(totalBeforeDiscount * (1 - discount / 100));
}

export function formatPriceDisplay(cents: number): string {
  return (cents / 100).toFixed(2);
}