import { describe, it, expect, beforeAll } from 'vitest';
import sgMail from '@sendgrid/mail';

describe('SendGrid Integration', () => {
  beforeAll(() => {
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    }
  });

  it('should have SENDGRID_API_KEY configured', () => {
    expect(process.env.SENDGRID_API_KEY).toBeDefined();
  });

  it('should validate SendGrid is initialized', () => {
    expect(sgMail).toBeDefined();
    expect(sgMail.send).toBeDefined();
  });

  it('should have Teams links configured', () => {
    expect(process.env.TEAMS_LINK_MASTERCLASS_1).toBeDefined();
    expect(process.env.TEAMS_LINK_MASTERCLASS_2).toBeDefined();
    expect(process.env.TEAMS_LINK_MASTERCLASS_3).toBeDefined();
  });

  it('should validate Teams links format', () => {
    const teams1 = process.env.TEAMS_LINK_MASTERCLASS_1;
    const teams2 = process.env.TEAMS_LINK_MASTERCLASS_2;
    const teams3 = process.env.TEAMS_LINK_MASTERCLASS_3;

    expect(teams1).toMatch(/^https:\/\/teams\.live\.com\/meet/);
    expect(teams2).toMatch(/^https:\/\/teams\.live\.com\/meet/);
    expect(teams3).toMatch(/^https:\/\/teams\.live\.com\/meet/);
  });

  it('should have all required environment variables', () => {
    expect(process.env.SENDGRID_API_KEY).toBeDefined();
    expect(process.env.STRIPE_CLE_SECRETE).toBeDefined();
    expect(process.env.STRIPE_PUBLISHABLE_KEY).toBeDefined();
  });
});
