import { describe, expect, it } from 'vitest';
import { calculateJazzySendRoiAndPacing } from '../src/calculators/jazzySendRoiAndPacing.js';

describe('JazzySend Email ROI, Plan & Daily Send Pacing Calculator', () => {
  it('recommends Starter Pipeline for small broadcast-only list with Resend free tier', () => {
    const res = calculateJazzySendRoiAndPacing({
      contacts: 250,
      monthlyEmails: 1000,
      brands: 1,
      needsAutomationsAndDrips: false,
      dailySendLimit: 90,
      currentProvider: 'mailchimp',
      billingCycle: 'annual',
    });

    expect(res.recommendedPlan.id).toBe('starter');
    expect(res.recommendedPlan.annualTotalUsd).toBe(290);
    expect(res.resendByokDelivery.estimatedMonthlyResendUsd).toBe(0);
    expect(res.dailySendPacingPlan.totalBatches).toBe(3);
    expect(res.dailySendPacingPlan.firstBatchSize).toBe(90);
    expect(res.dailySendPacingPlan.lastBatchSize).toBe(70);
    expect(res.brand.website).toBe('https://jazzysend.com');
    expect(res.brand.selfServeLinks.interactivePreview.url).toBe('https://jazzysend.com/app?preview=1');
  });

  it('recommends Growth Matrix when automations and drips are needed for 1 brand', () => {
    const res = calculateJazzySendRoiAndPacing({
      contacts: 4500,
      monthlyEmails: 18000,
      brands: 1,
      needsAutomationsAndDrips: true,
      currentProvider: 'constant_contact',
    });

    expect(res.recommendedPlan.id).toBe('growth');
    expect(res.recommendedPlan.includesAutomationsAndDrips).toBe(true);
    expect(res.resendByokDelivery.estimatedMonthlyResendUsd).toBe(20);
    expect(res.competitorComparison.estimatedAnnualSavingsWithJazzySendUsd).toBeGreaterThan(0);
  });

  it('recommends Multi-Brand Engine for 3 isolated brands and shows strong savings', () => {
    const res = calculateJazzySendRoiAndPacing({
      contacts: 12000,
      monthlyEmails: 48000,
      brands: 3,
      needsAutomationsAndDrips: true,
      currentProvider: 'mailchimp',
      billingCycle: 'annual',
    });

    expect(res.recommendedPlan.id).toBe('multi');
    expect(res.recommendedPlan.maxWorkspaces).toBe(3);
    expect(res.recommendedPlan.annualTotalUsd).toBe(990);
    expect(res.competitorComparison.estimatedAnnualSavingsWithJazzySendUsd).toBeGreaterThan(2000);
    expect(res.brand.product).toBe('JazzySend');
  });
});
