export interface PricingInput {
  planName: 'free' | 'pro_family' | 'pro_plus';
  childrenCount: number;
  billingPeriod: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
}

export interface PricingResult {
  baseCost: number; // in cents
  additionalChildrenCost: number;
  subtotal: number;
  siblingDiscount: number;
  upfrontDiscount: number;
  totalDiscount: number;
  finalAmount: number;
  monthlyEquivalent: number;
  appliedDiscounts: Array<{
    type: string;
    description: string;
    amount: number;
    percentage?: number;
  }>;
}

export interface PricingPlan {
  id: string;
  name: string;
  displayName: string;
  basePriceUsd: number;
  includedChildren: number;
  additionalChildPriceUsd: number;
  features: any;
}

export interface SubscriptionDiscount {
  id: string;
  discountType: string;
  name: string;
  description: string;
  discountValue: number;
  conditions: any;
}

export class PricingCalculator {
  constructor(
    private plans: Map<string, PricingPlan>,
    private discounts: SubscriptionDiscount[]
  ) {}

  calculate(input: PricingInput): PricingResult {
    const plan = this.plans.get(input.planName);
    if (!plan) throw new Error(`Plan ${input.planName} not found`);

    // Step 1: Calculate base cost
    const baseCost = plan.basePriceUsd;
    
    // Step 2: Calculate additional children cost
    const extraChildren = Math.max(0, input.childrenCount - plan.includedChildren);
    const additionalChildrenCost = extraChildren * plan.additionalChildPriceUsd;
    
    // Step 3: Calculate subtotal
    const monthlySubtotal = baseCost + additionalChildrenCost;
    const periodMultiplier = this.getPeriodMultiplier(input.billingPeriod);
    const subtotal = monthlySubtotal * periodMultiplier;

    // Step 4: Apply sibling discount (before upfront discount)
    const siblingDiscountResult = this.calculateSiblingDiscount(subtotal, extraChildren);
    const afterSiblingDiscount = subtotal - siblingDiscountResult.amount;

    // Step 5: Apply upfront discount (after sibling discount)
    const upfrontDiscountResult = this.calculateUpfrontDiscount(
      afterSiblingDiscount, 
      input.billingPeriod
    );
    const finalAmount = afterSiblingDiscount - upfrontDiscountResult.amount;

    return {
      baseCost,
      additionalChildrenCost,
      subtotal,
      siblingDiscount: siblingDiscountResult.amount,
      upfrontDiscount: upfrontDiscountResult.amount,
      totalDiscount: siblingDiscountResult.amount + upfrontDiscountResult.amount,
      finalAmount,
      monthlyEquivalent: Math.round(finalAmount / periodMultiplier),
      appliedDiscounts: [
        ...siblingDiscountResult.applied,
        ...upfrontDiscountResult.applied
      ]
    };
  }

  private getPeriodMultiplier(period: string): number {
    switch (period) {
      case 'monthly': return 1;
      case 'quarterly': return 3;
      case 'semi_annual': return 6;
      case 'annual': return 12;
      default: return 1;
    }
  }

  private calculateSiblingDiscount(subtotal: number, extraChildren: number) {
    if (extraChildren === 0) {
      return { amount: 0, applied: [] };
    }

    const siblingDiscount = this.discounts.find(d => d.discountType === 'sibling');
    if (!siblingDiscount) {
      return { amount: 0, applied: [] };
    }

    const maxSiblings = siblingDiscount.conditions?.max_siblings || 5;
    const discountPerSibling = siblingDiscount.discountValue;
    const effectiveSiblings = Math.min(extraChildren, maxSiblings);
    const totalPercentage = Math.min(effectiveSiblings * discountPerSibling, 25);
    const discountAmount = Math.round(subtotal * (totalPercentage / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'sibling',
        description: `${totalPercentage}% sibling discount (${effectiveSiblings} additional children)`,
        amount: discountAmount,
        percentage: totalPercentage
      }]
    };
  }

  private calculateUpfrontDiscount(amount: number, billingPeriod: string) {
    const periodMonths = this.getPeriodMultiplier(billingPeriod);
    if (periodMonths === 1) {
      return { amount: 0, applied: [] };
    }

    const upfrontDiscount = this.discounts.find(d => 
      d.discountType === 'upfront' && d.conditions?.months === periodMonths
    );

    if (!upfrontDiscount) {
      return { amount: 0, applied: [] };
    }

    const discountAmount = Math.round(amount * (upfrontDiscount.discountValue / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'upfront',
        description: `${upfrontDiscount.discountValue}% off ${periodMonths} month${periodMonths > 1 ? 's' : ''} upfront`,
        amount: discountAmount,
        percentage: upfrontDiscount.discountValue
      }]
    };
  }
}