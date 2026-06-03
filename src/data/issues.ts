import { ShopifyIssue } from "../types";

export const issues: ShopifyIssue[] = [
  {
    id: "issue_mobile_pdp_cvr",
    title: "Mobile product page conversion dropped",
    category: "cro",
    severity: "high",
    metric: "Mobile conversion dropped from 1.8% to 1.3%",
    evidence: [
      "Hotjar shows rage clicks near variant selector",
      "CTA appears below fold on mobile",
      "Rebuy widget loads above primary purchase block",
    ],
    estimated_monthly_impact_usd: 4200,
  },
  {
    id: "issue_checkout_abandonment",
    title: "Checkout abandonment rate increased",
    category: "checkout",
    severity: "high",
    metric: "Checkout abandonment at 68%, up from 54% last quarter",
    evidence: [
      "Triple Whale shows drop-off at shipping step",
      "No express checkout option visible on mobile",
      "Discount code field causes page re-render and cart reset on iOS",
    ],
    estimated_monthly_impact_usd: 6800,
  },
  {
    id: "issue_subscription_attach",
    title: "Subscription attach rate below benchmark",
    category: "subscriptions",
    severity: "medium",
    metric: "Subscription attach rate at 7%, category benchmark is 18%",
    evidence: [
      "Recharge subscribe-and-save option not shown on PDP",
      "No post-purchase subscription upsell in Klaviyo flow",
      "Subscribe option hidden behind accordion on mobile",
    ],
    estimated_monthly_impact_usd: 2900,
  },
];
