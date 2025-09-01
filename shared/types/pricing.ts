// Pricing configuration for Nomad Nurture Academy
export interface PricingPlan {
  id: 'explorer' | 'global_citizen';
  name: string;
  description: string;
  features: string[];
  monthlyPrice: number; // per child in cents
  isFreeTier: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'explorer',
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
    isFreeTier: true
  },
  {
    id: 'global_citizen',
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
    stripePriceId: 'price_global_citizen_monthly'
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