import test from 'node:test';
import assert from 'node:assert/strict';
import { parseResearchInteraction } from './researchParser';

test('parseResearchInteraction concatenates all model_output steps and extracts thoughts, searches, images, and citations', () => {
  const sample = {
    id: 'int_123',
    status: 'completed',
    steps: [
      {
        type: 'thought',
        summary: [{ type: 'text', text: 'Breaking down market benchmarks.' }],
      },
      {
        type: 'google_search_call',
        queries: ['SaaS PM benchmark 2026', 'Enterprise Kanban adoption'],
      },
      {
        type: 'google_search_result',
        results: [
          { title: 'Gartner Report', url: 'https://example.com/gartner' },
          { title: 'Duplicate', url: 'https://example.com/gartner' },
        ],
      },
      {
        type: 'model_output',
        content: [{ type: 'text', text: '# Executive Summary\n\nPart 1. ' }],
      },
      {
        type: 'model_output',
        content: [
          { type: 'text', text: 'Part 2 with [Market Data](https://example.com/data).' },
          { type: 'image', mime_type: 'image/png', data: 'iVBORw0KGgo=' },
        ],
      },
    ],
  };

  const parsed = parseResearchInteraction(sample);
  assert.equal(parsed.id, 'int_123');
  assert.equal(parsed.status, 'completed');
  assert.equal(
    parsed.fullText,
    '# Executive Summary\n\nPart 1. Part 2 with [Market Data](https://example.com/data).'
  );
  assert.equal(parsed.images.length, 1);
  assert.equal(parsed.trace.length, 2);
  assert.equal(parsed.trace[0].kind, 'thought');
  assert.equal(parsed.trace[1].kind, 'search');
  assert.equal(parsed.sources.length, 2);
  assert.equal(parsed.sources[0].url, 'https://example.com/gartner');
  assert.equal(parsed.sources[1].url, 'https://example.com/data');
});

test('parseResearchInteraction falls back to output_text and parses structured errors', () => {
  const parsed = parseResearchInteraction({
    id: 'int_err',
    status: 'failed',
    error: { message: 'Quota exceeded' },
    output_text: 'Partial summary',
    steps: [],
  });

  assert.equal(parsed.status, 'failed');
  assert.equal(parsed.error, 'Quota exceeded');
  assert.equal(parsed.fullText, 'Partial summary');
});
