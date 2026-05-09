export type MemberTier = "guest" | "silver" | "gold" | "platinum";

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minimumSubtotal?: number;
}

export interface PricingInput {
  subtotal: number;
  tier: MemberTier;
  coupon?: Coupon;
  shippingCountry: "US" | "CA" | "GB";
}

export interface PricingBreakdown {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

const tierDiscounts: Record<MemberTier, number> = {
  guest: 0,
  silver: 0.05,
  gold: 0.1,
  platinum: 0.15
};

const shippingByCountry: Record<PricingInput["shippingCountry"], number> = {
  US: 7.99,
  CA: 12.99,
  GB: 14.99
};

export function calculateOrderTotal(input: PricingInput): PricingBreakdown {
  if (!Number.isFinite(input.subtotal) || input.subtotal <= 0) {
    throw new Error("Subtotal must be a positive amount.");
  }

  const tierDiscount = input.subtotal * tierDiscounts[input.tier];
  const couponDiscount = calculateCouponDiscount(input.subtotal, input.coupon);
  const discount = roundMoney(Math.min(input.subtotal, tierDiscount + couponDiscount));
  const taxableAmount = input.subtotal - discount;
  const shipping = taxableAmount >= 100 ? 0 : shippingByCountry[input.shippingCountry];
  const tax = roundMoney(taxableAmount * 0.0825);
  const total = roundMoney(taxableAmount + shipping + tax);

  return {
    subtotal: roundMoney(input.subtotal),
    discount,
    shipping,
    tax,
    total
  };
}

function calculateCouponDiscount(subtotal: number, coupon?: Coupon): number {
  if (!coupon) {
    return 0;
  }

  if (coupon.minimumSubtotal && subtotal < coupon.minimumSubtotal) {
    return 0;
  }

  if (coupon.type === "percent") {
    if (coupon.value <= 0 || coupon.value > 50) {
      throw new Error("Percent coupon must be between 1 and 50.");
    }
    return subtotal * (coupon.value / 100);
  }

  if (coupon.value <= 0) {
    throw new Error("Fixed coupon must be positive.");
  }

  return coupon.value;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
