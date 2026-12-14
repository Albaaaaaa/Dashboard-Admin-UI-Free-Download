export interface PaginationSlice {
  page: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  pages: (number | 'ellipsis')[];
}

export function computePagination(
  currentPage: number,
  totalItems: number,
  pageSize: number
): PaginationSlice {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const page = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalItems === 0 ? 0 : (page - 1) * safePageSize + 1;
  const endIndex = Math.min(totalItems, page * safePageSize);

  const pages: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('ellipsis');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return { page, totalPages, startIndex, endIndex, pages };
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? Math.round(value) : value.toFixed(1)} ${units[exp]}`;
}

export function buildSparklinePath(
  values: number[],
  width: number,
  height: number,
  padding = 2
): string {
  if (values.length === 0) return '';
  if (values.length === 1) {
    const midY = height / 2;
    return `M ${padding} ${midY} L ${width - padding} ${midY}`;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const usableW = Math.max(1, width - padding * 2);
  const usableH = Math.max(1, height - padding * 2);

  return values
    .map((v, i) => {
      const x = padding + (i / (values.length - 1)) * usableW;
      const y = padding + usableH - ((v - min) / range) * usableH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}
