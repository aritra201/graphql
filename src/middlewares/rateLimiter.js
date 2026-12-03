const rateLimitWindowMs = 60 * 1000; // 1 minute window
const maxRequestsPerWindow = 100; // 60 requests per IP per window

// Store request counts per IP
const ipRequestCounts = new Map();

const rateLimiter = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();

  if (!ipRequestCounts.has(ip)) {
    ipRequestCounts.set(ip, []);
  }

  // Remove timestamps older than window
  const timestamps = ipRequestCounts.get(ip).filter(ts => now - ts < rateLimitWindowMs);
  timestamps.push(now);
  ipRequestCounts.set(ip, timestamps);

  if (timestamps.length > maxRequestsPerWindow) {
    return res.status(429).json({ message: 'Too many requests. Please try again later.' });
  }

  next();
};

module.exports = rateLimiter 