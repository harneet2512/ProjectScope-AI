import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction, Express } from 'express';

// CORS configuration
export const corsOptions = {
  origin: function (origin: string | undefined, callback: Function) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // In production, only allow specific domains
    const allowedOrigins = [
      'https://your-production-domain.com',
      'https://your-staging-domain.com'
    ];
    
    if (origin && allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// Rate limiting configurations
export const createRateLimiter = (windowMs: number, max: number, message?: string) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message || 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// General API rate limiter
export const apiLimiter = createRateLimiter(15 * 60 * 1000, 100, 'Too many API requests from this IP, please try again in 15 minutes.');

// Stricter rate limiting for auth endpoints
export const authLimiter = createRateLimiter(15 * 60 * 1000, 5, 'Too many authentication attempts from this IP, please try again in 15 minutes.');

// Analysis endpoints rate limiter
export const analysisLimiter = createRateLimiter(60 * 60 * 1000, 10, 'Too many analysis requests from this IP, please try again in an hour.');

// Helmet security configuration
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Needed for Vite in dev
      connectSrc: ["'self'", "https:", "wss:"],
    },
  },
  crossOriginEmbedderPolicy: false, // Needed for some third-party integrations
});

// Input validation schemas
export const validateGitHubUrl = [
  body('repoUrl')
    .isURL({ protocols: ['https'] })
    .matches(/^https:\/\/github\.com\/[^\/]+\/[^\/]+/)
    .withMessage('Must be a valid GitHub repository URL'),
  handleValidationErrors
];

export const validateWebUrl = [
  body('appUrl')
    .isURL({ protocols: ['https', 'http'] })
    .isLength({ max: 500 })
    .withMessage('Must be a valid URL (max 500 characters)')
    .custom((url) => {
      const parsed = new URL(url);
      // Block localhost and private IPs in production
      if (process.env.NODE_ENV === 'production') {
        if (parsed.hostname === 'localhost' || 
            parsed.hostname === '127.0.0.1' ||
            parsed.hostname.startsWith('192.168.') ||
            parsed.hostname.startsWith('10.') ||
            parsed.hostname.startsWith('172.')) {
          throw new Error('Private/local URLs not allowed in production');
        }
      }
      return true;
    }),
  handleValidationErrors
];

export const validateArtifactId = [
  param('id')
    .isUUID()
    .withMessage('Invalid artifact ID format'),
  handleValidationErrors
];

export const validateVisibility = [
  body('visibility')
    .isIn(['PRIVATE', 'SKILL_ONLY', 'PUBLIC'])
    .withMessage('Visibility must be PRIVATE, SKILL_ONLY, or PUBLIC'),
  handleValidationErrors
];

export const validateEmail = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Must be a valid email address'),
  handleValidationErrors
];

export const validateMagicCode = [
  body('code')
    .isLength({ min: 6, max: 10 })
    .isAlphanumeric()
    .withMessage('Invalid magic code format'),
  handleValidationErrors
];

// Validation error handler
export function handleValidationErrors(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Invalid input',
      details: errors.array().map(error => ({
        field: error.type === 'field' ? (error as any).path : 'unknown',
        message: error.msg
      }))
    });
  }
  next();
}

// Secure error handler
export function secureErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  // Log the full error for debugging
  console.error('Error:', err);

  // Don't expose internal error details in production
  if (process.env.NODE_ENV === 'production') {
    // Only send generic error message
    const status = err.status || 500;
    res.status(status).json({
      error: status === 404 ? 'Not found' : 'Internal server error'
    });
  } else {
    // In development, send more detailed error info
    const status = err.status || 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }
}

// Setup all security middleware
export function setupSecurity(app: Express) {
  // Basic security headers
  app.use(helmetConfig);
  
  // CORS
  app.use(cors(corsOptions));
  
  // Request size limits
  app.use('/api', (req, res, next) => {
    // Different limits for different endpoints
    if (req.path.includes('/upload')) {
      return next(); // Handle in upload-specific middleware
    } else if (req.path.includes('/analyze')) {
      // Larger limit for analysis endpoints that might receive code
      if (req.body && typeof req.body === 'object') {
        req.body = JSON.stringify(req.body).length > 2 * 1024 * 1024 ? null : req.body;
      }
    } else {
      // Standard limit for other endpoints  
      if (req.body && typeof req.body === 'object') {
        req.body = JSON.stringify(req.body).length > 100 * 1024 ? null : req.body;
      }
    }
    next();
  });

  // Apply rate limiting to all API routes
  app.use('/api', apiLimiter);
  
  // Stricter rate limiting for auth routes
  app.use('/api/auth', authLimiter);
  
  // Analysis-specific rate limiting
  app.use('/api/ingest', analysisLimiter);
  app.use('/api/analyze', analysisLimiter);
}