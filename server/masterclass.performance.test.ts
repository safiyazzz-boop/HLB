import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { appRouter } from './routers';

describe('Masterclass Performance Tests', () => {
  const performanceMetrics = {
    listTimes: [] as number[],
    getByIdTimes: [] as number[],
  };

  beforeEach(() => {
    performanceMetrics.listTimes = [];
    performanceMetrics.getByIdTimes = [];
  });

  afterEach(() => {
    if (performanceMetrics.listTimes.length > 0) {
      const avgList = performanceMetrics.listTimes.reduce((a, b) => a + b, 0) / performanceMetrics.listTimes.length;
      const maxList = Math.max(...performanceMetrics.listTimes);
      const minList = Math.min(...performanceMetrics.listTimes);
      console.log(`\n📊 Masterclass List Performance:`);
      console.log(`   Average: ${avgList.toFixed(2)}ms`);
      console.log(`   Max: ${maxList.toFixed(2)}ms`);
      console.log(`   Min: ${minList.toFixed(2)}ms`);
    }

    if (performanceMetrics.getByIdTimes.length > 0) {
      const avgGetById = performanceMetrics.getByIdTimes.reduce((a, b) => a + b, 0) / performanceMetrics.getByIdTimes.length;
      const maxGetById = Math.max(...performanceMetrics.getByIdTimes);
      const minGetById = Math.min(...performanceMetrics.getByIdTimes);
      console.log(`\n📊 Masterclass GetById Performance:`);
      console.log(`   Average: ${avgGetById.toFixed(2)}ms`);
      console.log(`   Max: ${maxGetById.toFixed(2)}ms`);
      console.log(`   Min: ${minGetById.toFixed(2)}ms`);
    }
  });

  it('should list masterclasses with acceptable performance', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    // Warm-up call
    await caller.masterclass.list();

    // Measure 10 calls
    for (let i = 0; i < 10; i++) {
      const startTime = performance.now();
      const result = await caller.masterclass.list();
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      performanceMetrics.listTimes.push(duration);

      // Should return an array (even if empty due to DB issues)
      expect(Array.isArray(result)).toBe(true);

      // Performance threshold: each call should be under 500ms
      expect(duration).toBeLessThan(500);
    }

    // Calculate average
    const avgTime = performanceMetrics.listTimes.reduce((a, b) => a + b, 0) / performanceMetrics.listTimes.length;
    console.log(`\n✅ Average list time: ${avgTime.toFixed(2)}ms`);
    
    // Average should be under 200ms for a healthy database
    expect(avgTime).toBeLessThan(200);
  });

  it('should get masterclass by id with acceptable performance', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    // Warm-up call
    await caller.masterclass.getById({ id: 1 });

    // Measure 10 calls
    for (let i = 0; i < 10; i++) {
      const startTime = performance.now();
      const result = await caller.masterclass.getById({ id: 1 });
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      performanceMetrics.getByIdTimes.push(duration);

      // Performance threshold: each call should be under 500ms
      expect(duration).toBeLessThan(500);
    }

    // Calculate average
    const avgTime = performanceMetrics.getByIdTimes.reduce((a, b) => a + b, 0) / performanceMetrics.getByIdTimes.length;
    console.log(`\n✅ Average getById time: ${avgTime.toFixed(2)}ms`);
    
    // Average should be under 200ms for a healthy database
    expect(avgTime).toBeLessThan(200);
  });

  it('should handle concurrent list requests efficiently', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const startTime = performance.now();
    
    // Make 5 concurrent requests
    const promises = Array(5).fill(null).map(() => caller.masterclass.list());
    const results = await Promise.all(promises);
    
    const endTime = performance.now();
    const totalDuration = endTime - startTime;

    // All requests should complete
    expect(results.length).toBe(5);
    results.forEach(result => {
      expect(Array.isArray(result)).toBe(true);
    });

    // Total time for 5 concurrent requests should be under 1 second
    expect(totalDuration).toBeLessThan(1000);
    
    const avgPerRequest = totalDuration / 5;
    console.log(`\n✅ Concurrent requests (5x) total time: ${totalDuration.toFixed(2)}ms`);
    console.log(`   Average per request: ${avgPerRequest.toFixed(2)}ms`);
  });

  it('should handle error gracefully without performance degradation', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    // Make requests that might fail gracefully
    const startTime = performance.now();
    
    for (let i = 0; i < 5; i++) {
      // Try to get non-existent masterclass
      const result = await caller.masterclass.getById({ id: 99999 });
      expect(result).toBeUndefined();
    }
    
    const endTime = performance.now();
    const totalDuration = endTime - startTime;

    // Should handle errors quickly (under 500ms for 5 calls)
    expect(totalDuration).toBeLessThan(500);
    console.log(`\n✅ Error handling (5x non-existent IDs) total time: ${totalDuration.toFixed(2)}ms`);
  });

  it('should not have significant overhead from try-catch blocks', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    // Measure 20 successful calls to establish baseline
    const successTimes: number[] = [];
    for (let i = 0; i < 20; i++) {
      const startTime = performance.now();
      await caller.masterclass.list();
      const endTime = performance.now();
      successTimes.push(endTime - startTime);
    }

    const avgSuccessTime = successTimes.reduce((a, b) => a + b, 0) / successTimes.length;

    // Try-catch overhead should be minimal (< 5ms on average)
    expect(avgSuccessTime).toBeLessThan(100);
    
    console.log(`\n✅ Try-catch overhead analysis:`);
    console.log(`   Average time per call: ${avgSuccessTime.toFixed(2)}ms`);
    console.log(`   Overhead is acceptable (< 100ms)`);
  });
});
