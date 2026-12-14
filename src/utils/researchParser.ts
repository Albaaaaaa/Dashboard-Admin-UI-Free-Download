export interface ResearchTraceItem {
  id: string;
  kind: 'thought' | 'search' | 'url' | 'code' | 'tool';
  title: string;
  detail?: string;
}

export interface ResearchSource {
  title: string;
  url: string;
}

export interface ResearchImage {
  mimeType: string;
  data: string;
}

export interface ParsedResearchInteraction {
  id: string;
  status: string;
  error: string | null;
  fullText: string;
  images: ResearchImage[];
  trace: ResearchTraceItem[];
  sources: ResearchSource[];
}

interface RawContentPart {
  type?: string;
  text?: string;
  data?: string;
  mime_type?: string;
}

interface RawSearchResult {
  title?: string;
  url?: string;
  uri?: string;
}

interface RawStep {
  type?: string;
  content?: RawContentPart[];
  summary?: RawContentPart[];
  arguments?: Record<string, unknown>;
  queries?: string[];
  query?: string;
  url?: string;
  urls?: string[];
  result?: unknown;
  results?: RawSearchResult[];
  name?: string;
}

interface RawInteraction {
  id?: string;
  status?: string;
  error?: unknown;
  steps?: RawStep[];
  output_text?: string | null;
}

function extractUrlsFromMarkdown(markdown: string): ResearchSource[] {
  const results: ResearchSource[] = [];
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    results.push({ title: match[1].trim(), url: match[2].trim() });
  }
  return results;
}

export function parseResearchInteraction(raw: unknown): ParsedResearchInteraction {
  const interaction = (raw ?? {}) as RawInteraction;
  const steps = Array.isArray(interaction.steps) ? interaction.steps : [];

  let fullText = '';
  const images: ResearchImage[] = [];
  const trace: ResearchTraceItem[] = [];
  const sourceMap = new Map<string, ResearchSource>();

  steps.forEach((step, idx) => {
    const stepType = step?.type ?? '';

    if (stepType === 'model_output' && Array.isArray(step.content)) {
      for (const item of step.content) {
        if (item?.type === 'text' && typeof item.text === 'string') {
          fullText += item.text;
        } else if (item?.type === 'image' && typeof item.data === 'string') {
          images.push({
            mimeType: item.mime_type || 'image/png',
            data: item.data,
          });
        }
      }
      return;
    }

    if (stepType === 'thought') {
      const summaryText = Array.isArray(step.summary)
        ? step.summary
            .filter((part) => typeof part?.text === 'string')
            .map((part) => part.text)
            .join('')
            .trim()
        : '';
      if (summaryText) {
        trace.push({
          id: `thought-${idx}`,
          kind: 'thought',
          title: 'Reasoning step',
          detail: summaryText,
        });
      }
      return;
    }

    if (stepType === 'google_search_call') {
      const queries = Array.isArray(step.queries)
        ? step.queries
        : typeof step.query === 'string'
          ? [step.query]
          : Array.isArray(step.arguments?.queries)
            ? (step.arguments.queries as string[])
            : typeof step.arguments?.query === 'string'
              ? [step.arguments.query as string]
              : [];
      trace.push({
        id: `search-${idx}`,
        kind: 'search',
        title: 'Web Search',
        detail: queries.length > 0 ? queries.join(' · ') : 'Searching web sources',
      });
      return;
    }

    if (stepType === 'google_search_result') {
      const candidates = Array.isArray(step.results)
        ? step.results
        : Array.isArray(step.result)
          ? (step.result as RawSearchResult[])
          : [];
      for (const entry of candidates) {
        const url = entry?.url || entry?.uri;
        if (typeof url === 'string' && url.startsWith('http')) {
          if (!sourceMap.has(url)) {
            sourceMap.set(url, {
              title: entry?.title?.trim() || url,
              url,
            });
          }
        }
      }
      return;
    }

    if (stepType === 'url_context_call') {
      const urls = Array.isArray(step.urls)
        ? step.urls
        : typeof step.url === 'string'
          ? [step.url]
          : typeof step.arguments?.url === 'string'
            ? [step.arguments.url as string]
            : [];
      trace.push({
        id: `url-${idx}`,
        kind: 'url',
        title: 'Reading Source',
        detail: urls.join(', ') || 'Inspecting webpage content',
      });
      return;
    }

    if (stepType === 'code_execution_call') {
      trace.push({
        id: `code-${idx}`,
        kind: 'code',
        title: 'Data Analysis',
        detail: 'Running Python analysis to synthesize findings',
      });
      return;
    }

    if (stepType === 'function_call' || stepType === 'mcp_server_tool_call') {
      trace.push({
        id: `tool-${idx}`,
        kind: 'tool',
        title: step.name ? `Tool: ${step.name}` : 'External Tool',
      });
    }
  });

  if (!fullText && typeof interaction.output_text === 'string') {
    fullText = interaction.output_text;
  }

  for (const extracted of extractUrlsFromMarkdown(fullText)) {
    if (!sourceMap.has(extracted.url)) {
      sourceMap.set(extracted.url, extracted);
    }
  }

  let errorMessage: string | null = null;
  if (interaction.error) {
    errorMessage =
      typeof interaction.error === 'string'
        ? interaction.error
        : typeof (interaction.error as { message?: string }).message === 'string'
          ? (interaction.error as { message: string }).message
          : JSON.stringify(interaction.error);
  }

  return {
    id: interaction.id ?? '',
    status: interaction.status ?? 'in_progress',
    error: errorMessage,
    fullText,
    images,
    trace,
    sources: Array.from(sourceMap.values()),
  };
}
