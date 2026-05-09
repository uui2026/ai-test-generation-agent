import { calculateOrderTotal } from "../order";

describe("calculateOrderTotal", () => {
  it("applies tier discounts, coupon discounts, tax, and free shipping", () => {
    const result = calculateOrderTotal({
      subtotal: 150,
      tier: "gold",
      coupon: {
        code: "SAVE10",
        type: "fixed",
        value: 10
      },
      shippingCountry: "US"
    });

    expect(result).toEqual({
      subtotal: 150,
      discount: 25,
      shipping: 0,
      tax: 10.31,
      total: 135.31
    });
  });

  it("rejects invalid percent coupons", () => {
    expect(() =>
      calculateOrderTotal({
        subtotal: 80,
        tier: "guest",
        coupon: {
          code: "TOO_MUCH",
          type: "percent",
          value: 75
        },
        shippingCountry: "CA"
      })
    ).toThrow("Percent coupon must be between 1 and 50.");
  });
});
