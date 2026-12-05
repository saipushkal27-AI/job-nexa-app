const SENSITIVE_KEY_RE = /password|secret|token|authorization|apikey|api_key|salt|hash|cookie/i;

export function redactSensitive(value, depth = 0) {
  if (depth > 4) return '[TRUNCATED]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    // Redact Bearer tokens or Google API keys if embedded inside strings
    return value
      .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
      .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_API_KEY]')
      .replace(/ya29\.[0-9A-Za-z\-_]+/g, '[REDACTED_OAUTH_TOKEN]');
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map(v => redactSensitive(v, depth + 1));
  }
  if (typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY_RE.test(k)) {
        clean[k] = '[REDACTED]';
      } else {
        clean[k] = redactSensitive(v, depth + 1);
      }
    }
    return clean;
  }
  return value;
}

function writeLog(level, message, meta = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: redactSensitive(String(message)),
    ...(Object.keys(meta).length > 0 ? { meta: redactSensitive(meta) } : {})
  };
  if (level === 'error') {
    console.error(JSON.stringify(entry));
  } else if (level === 'warn') {
    console.warn(JSON.stringify(entry));
  } else if (process.env.VERBOSE_LOGS === 'true' || level === 'info') {
    console.log(JSON.stringify(entry));
  }
}

export const logger = {
  info: (msg, meta) => writeLog('info', msg, meta),
  warn: (msg, meta) => writeLog('warn', msg, meta),
  error: (msg, meta) => writeLog('error', msg, meta)
};
