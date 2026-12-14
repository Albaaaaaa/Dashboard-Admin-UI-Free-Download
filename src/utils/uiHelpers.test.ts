import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSparklinePath, computePagination, formatFileSize } from './uiHelpers';

test('computePagination clamps pages and emits ellipsis for large ranges', () => {
  const res = computePagination(5, 100, 10);
  assert.equal(res.page, 5);
  assert.equal(res.totalPages, 10);
  assert.equal(res.startIndex, 41);
  assert.equal(res.endIndex, 50);
  assert.deepEqual(res.pages, [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);

  const clamped = computePagination(99, 12, 5);
  assert.equal(clamped.page, 3);
  assert.equal(clamped.endIndex, 12);
});

test('formatFileSize renders human-readable units cleanly', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(1536), '1.5 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});

test('buildSparklinePath produces valid SVG polyline path commands', () => {
  const path = buildSparklinePath([10, 20, 15, 30], 100, 32, 2);
  assert.ok(path.startsWith('M 2.0 '));
  assert.equal(path.split('L ').length, 4);
  assert.equal(buildSparklinePath([], 100, 32), '');
});
