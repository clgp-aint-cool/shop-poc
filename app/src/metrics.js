// Xuất metric theo định dạng text của Prometheus, không cần thư viện ngoài.
const BUCKETS = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5];

export function createMetrics(version) {
  const requests = new Map();
  const durations = new Map();

  return {
    observe({ method, path, status, seconds }) {
      const key = `method="${method}",path="${path}",status="${status}"`;
      requests.set(key, (requests.get(key) ?? 0) + 1);

      const h = durations.get(path) ?? { counts: BUCKETS.map(() => 0), count: 0, sum: 0 };
      BUCKETS.forEach((limit, i) => {
        if (seconds <= limit) h.counts[i] += 1;
      });
      h.count += 1;
      h.sum += seconds;
      durations.set(path, h);
    },

    render() {
      const out = [
        '# TYPE shop_build_info gauge',
        `shop_build_info{version="${version.replace(/[^\w.:@-]/g, '')}"} 1`,
        '# TYPE http_requests_total counter',
      ];
      for (const [labels, value] of requests) out.push(`http_requests_total{${labels}} ${value}`);
      out.push('# TYPE http_request_duration_seconds histogram');
      for (const [path, h] of durations) {
        BUCKETS.forEach((limit, i) => {
          out.push(`http_request_duration_seconds_bucket{path="${path}",le="${limit}"} ${h.counts[i]}`);
        });
        out.push(`http_request_duration_seconds_bucket{path="${path}",le="+Inf"} ${h.count}`);
        out.push(`http_request_duration_seconds_sum{path="${path}"} ${h.sum}`);
        out.push(`http_request_duration_seconds_count{path="${path}"} ${h.count}`);
      }
      return out.join('\n') + '\n';
    },
  };
}
