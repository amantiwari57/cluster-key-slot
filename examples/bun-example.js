#!/usr/bin/env bun

/**
 * Example usage of cluster-key-slot with Bun runtime
 * Run with: bun examples/bun-example.js
 */

const calculateSlot = require('../lib/index.js');
const { generateMulti } = require('../lib/index.js');

console.log('🚀 Bun + cluster-key-slot Example');
console.log('=================================\n');

// Example 1: Basic key slot calculation
console.log('1. Basic Key Slot Calculation:');
const basicKeys = ['user:123', 'session:abc', 'cache:xyz'];
basicKeys.forEach(key => {
  const slot = calculateSlot(key);
  console.log(`   "${key}" → slot ${slot}`);
});

// Example 2: Redis cluster key tags (for same-slot operations)
console.log('\n2. Redis Cluster Key Tags (same slot):');
const taggedKeys = [
  'user:{session:abc123}:profile',
  'user:{session:abc123}:settings', 
  'user:{session:abc123}:preferences'
];
taggedKeys.forEach(key => {
  const slot = calculateSlot(key);
  console.log(`   "${key}" → slot ${slot}`);
});

// Example 3: Multi-key validation
console.log('\n3. Multi-key Slot Validation:');
const multiSlot = generateMulti(taggedKeys);
console.log(`   All tagged keys → slot ${multiSlot} (same slot confirmed)`);

const mixedKeys = ['key1', 'key2', 'key3'];
const mixedSlot = generateMulti(mixedKeys);
console.log(`   Mixed keys → slot ${mixedSlot} (-1 means different slots)`);

// Example 4: Performance demonstration
console.log('\n4. Performance Test:');
const iterations = 100000;
const testKey = 'performance:test:key:{shard}:data';

console.time('Bun Performance');
for (let i = 0; i < iterations; i++) {
  calculateSlot(`${testKey}:${i}`);
}
console.timeEnd('Bun Performance');

// Example 5: Unicode and Buffer support
console.log('\n5. Unicode and Buffer Support:');
const unicodeKeys = ['用户:123', 'пользователь:456', '🚀rocket🚀'];
unicodeKeys.forEach(key => {
  const slot = calculateSlot(key);
  console.log(`   "${key}" → slot ${slot}`);
});

const bufferKey = Buffer.from('binary-key-data');
console.log(`   Buffer(${bufferKey.toString()}) → slot ${calculateSlot(bufferKey)}`);

console.log('\n✅ Bun example completed successfully!');
console.log('💡 Try running: bun test --coverage for full test suite');
