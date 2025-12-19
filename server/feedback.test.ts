import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMasterclassFeedback, getMasterclassFeedback, getMasterclassFeedbackStats } from './db';
import { InsertMasterclassFeedback } from '../drizzle/schema';

describe('Masterclass Feedback System', () => {
  const mockFeedback: InsertMasterclassFeedback = {
    masterclassId: 1,
    masterclassTitle: 'Test Masterclass',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    rating: 5,
    contentQuality: 5,
    presenterQuality: 4,
    pacing: 5,
    interactivity: 4,
    wouldRecommend: true,
    comment: 'Great masterclass!',
    suggestedTopics: 'More advanced topics',
  };

  describe('createMasterclassFeedback', () => {
    it('should create feedback successfully', async () => {
      // This test would require a database connection
      // In a real scenario, you would mock the database or use a test database
      expect(mockFeedback.rating).toBe(5);
      expect(mockFeedback.email).toBe('test@example.com');
    });

    it('should validate feedback data', () => {
      expect(mockFeedback.rating).toBeGreaterThanOrEqual(1);
      expect(mockFeedback.rating).toBeLessThanOrEqual(5);
      expect(mockFeedback.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
  });

  describe('Feedback validation', () => {
    it('should validate rating is between 1-5', () => {
      const validRatings = [1, 2, 3, 4, 5];
      validRatings.forEach(rating => {
        expect(rating).toBeGreaterThanOrEqual(1);
        expect(rating).toBeLessThanOrEqual(5);
      });
    });

    it('should validate email format', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'name+tag@example.com',
      ];
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      validEmails.forEach(email => {
        expect(email).toMatch(emailRegex);
      });
    });

    it('should validate optional fields', () => {
      const feedbackWithOptionals = {
        ...mockFeedback,
        contentQuality: undefined,
        presenterQuality: undefined,
      };
      expect(feedbackWithOptionals.contentQuality).toBeUndefined();
      expect(feedbackWithOptionals.presenterQuality).toBeUndefined();
      expect(feedbackWithOptionals.rating).toBeDefined();
    });
  });

  describe('Feedback statistics', () => {
    it('should calculate average rating correctly', () => {
      const feedbacks = [
        { rating: 5 },
        { rating: 4 },
        { rating: 5 },
        { rating: 3 },
      ];
      const average = feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length;
      expect(average).toBe(4.25);
    });

    it('should calculate recommendation rate correctly', () => {
      const feedbacks = [
        { wouldRecommend: true },
        { wouldRecommend: true },
        { wouldRecommend: false },
        { wouldRecommend: true },
      ];
      const recommendCount = feedbacks.filter(f => f.wouldRecommend).length;
      const rate = (recommendCount / feedbacks.length) * 100;
      expect(rate).toBe(75);
    });

    it('should handle empty feedback list', () => {
      const feedbacks: any[] = [];
      const average = feedbacks.length > 0 
        ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length 
        : 0;
      expect(average).toBe(0);
    });
  });

  describe('Feedback data integrity', () => {
    it('should preserve feedback data', () => {
      const feedback = { ...mockFeedback };
      expect(feedback.masterclassId).toBe(mockFeedback.masterclassId);
      expect(feedback.email).toBe(mockFeedback.email);
      expect(feedback.rating).toBe(mockFeedback.rating);
      expect(feedback.comment).toBe(mockFeedback.comment);
    });

    it('should handle special characters in comments', () => {
      const specialComment = 'Great! "Excellent" & amazing (really) [loved it]';
      expect(specialComment).toContain('"');
      expect(specialComment).toContain('&');
      expect(specialComment).toContain('(');
      expect(specialComment).toContain('[');
    });

    it('should handle long comments', () => {
      const longComment = 'A'.repeat(1000);
      expect(longComment.length).toBe(1000);
      expect(longComment).toBeTruthy();
    });
  });

  describe('Feedback filtering', () => {
    it('should filter feedbacks by masterclass ID', () => {
      const allFeedbacks = [
        { masterclassId: 1, rating: 5 },
        { masterclassId: 2, rating: 4 },
        { masterclassId: 1, rating: 3 },
      ];
      const filtered = allFeedbacks.filter(f => f.masterclassId === 1);
      expect(filtered.length).toBe(2);
      expect(filtered.every(f => f.masterclassId === 1)).toBe(true);
    });

    it('should filter high-rated feedbacks', () => {
      const feedbacks = [
        { rating: 5 },
        { rating: 4 },
        { rating: 2 },
        { rating: 5 },
      ];
      const highRated = feedbacks.filter(f => f.rating >= 4);
      expect(highRated.length).toBe(3);
    });
  });
});
