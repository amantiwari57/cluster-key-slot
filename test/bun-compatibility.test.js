/* eslint-env mocha */
/* eslint func-names: 0 */

// Test both CommonJS and ESM imports in Bun
const { describe, it, expect } = require('bun:test');
const assert = require('assert');
const calculateSlot = require('../lib/index.js');
const { generateMulti } = require('../lib/index.js');

// Comprehensive test data
const testCases = [
  // Basic string tests
  { input: 'test', expected: 6918 },
  { input: 'foobar', expected: 12325 },
  { input: 'hello-world', expected: 13735 },
  
  // Key tag tests (Redis cluster key hashing)
  { input: 'user:{123}:profile', expected: 5970 },
  { input: 'session:{abc}:data', expected: 7638 },
  { input: '{tag}key', expected: 8338 },
  { input: 'prefix{tag}suffix', expected: 8338 },
  
  // Buffer tests
  { input: Buffer.from('test'), expected: 6918 },
  { input: Buffer.from('foobar'), expected: 12325 },
  { input: Buffer.from([0x7b, 0x7d]), expected: 15257 },
  
  // Unicode tests
  { input: '测试', expected: 8027 },
  { input: '🚀', expected: 11757 },
  { input: '漢字', expected: 14191 },
  { input: 'café', expected: 5735 },
  
  // Edge cases
  { input: '', expected: 0 },
  { input: '{', expected: 4092 },
  { input: '}', expected: 12090 },
  { input: '{}', expected: 15257 },
  { input: '{{}}', expected: 4092 },
];

const multiKeyTestCases = [
  {
    keys: ['user:{123}:profile', 'user:{123}:settings', 'user:{123}:data'],
    expected: 5970,
    description: 'same tag should return same slot'
  },
  {
    keys: ['key1', 'key2', 'key3'],
    expected: -1,
    description: 'different keys should return -1'
  },
  {
    keys: ['{abc}test', '{abc}data', '{abc}more'],
    expected: 7638,
    description: 'same tag prefix should work'
  }
];

describe('Bun Compatibility Tests', function() {
  describe('Single Key Slot Calculation', function() {
    testCases.forEach(({ input, expected }) => {
      it(`should calculate correct slot for ${typeof input === 'string' ? input : `Buffer(${input.toString()})`}`, function() {
        const result = calculateSlot(input);
        assert.strictEqual(result, expected, 
          `Expected ${expected} but got ${result} for input: ${input}`);
      });
    });
  });

  describe('Multiple Key Slot Calculation', function() {
    multiKeyTestCases.forEach(({ keys, expected, description }) => {
      it(`should handle ${description}`, function() {
        const result = generateMulti(keys);
        assert.strictEqual(result, expected,
          `Expected ${expected} but got ${result} for keys: ${keys.join(', ')}`);
      });
    });
  });

  describe('Performance and Memory Tests', function() {
    it('should handle large strings efficiently', function() {
      const largeString = 'x'.repeat(10000);
      const startTime = performance.now();
      const result = calculateSlot(largeString);
      const endTime = performance.now();
      
      assert.strictEqual(typeof result, 'number');
      assert.strictEqual(result, 10005); // Expected result for 10k 'x' chars
      assert(endTime - startTime < 10, 'Should complete within 10ms');
    });

    it('should handle many calculations efficiently', function() {
      const startTime = performance.now();
      for (let i = 0; i < 1000; i++) {
        calculateSlot(`key-${i}`);
      }
      const endTime = performance.now();
      
      assert(endTime - startTime < 50, 'Should complete 1000 calculations within 50ms');
    });
  });

  describe('Bun-specific Features', function() {
    it('should work with Bun Buffer implementation', function() {
      // Test Bun's Buffer implementation specifically
      const bunBuffer = new Uint8Array([0x74, 0x65, 0x73, 0x74]); // 'test' in bytes
      const result = calculateSlot(bunBuffer);
      assert.strictEqual(result, 6918);
    });

    it('should work with Bun async context', async function() {
      const promise = new Promise((resolve) => {
        setTimeout(() => {
          resolve(calculateSlot('async-test'));
        }, 1);
      });
      
      const result = await promise;
      assert.strictEqual(typeof result, 'number');
    });
  });

  describe('Type Safety', function() {
    it('should handle various input types gracefully', function() {
      // String
      assert.strictEqual(typeof calculateSlot('test'), 'number');
      
      // Buffer
      assert.strictEqual(typeof calculateSlot(Buffer.from('test')), 'number');
      
      // Uint8Array (which Bun uses internally)
      assert.strictEqual(typeof calculateSlot(new Uint8Array([116, 101, 115, 116])), 'number');
    });
  });
});
