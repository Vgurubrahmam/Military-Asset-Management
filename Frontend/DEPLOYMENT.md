# Frontend Deployment Guide

Comprehensive guide for deploying the Military Asset Management System frontend to production.

## Table of Contents

1. [Pre-deployment Checklist](#pre-deployment-checklist)
2. [Build Process](#build-process)
3. [Deployment Platforms](#deployment-platforms)
4. [Environment Configuration](#environment-configuration)
5. [Performance Optimization](#performance-optimization)
6. [Monitoring & Maintenance](#monitoring--maintenance)

## Pre-deployment Checklist

Before deploying to production:

- [ ] All tests passing: `npm test`
- [ ] No console errors or warnings
- [ ] All API endpoints connected and tested
- [ ] Environment variables configured
- [ ] Build succeeds: `npm run build` (0 errors)
- [ ] Production build tested locally: `npm run preview`
- [ ] Security audit passed: `npm audit`
- [ ] Performance optimized (bundle size <500KB)
- [ ] CSS tree-shaking enabled
- [ ] Source maps disabled (if security required)
- [ ] Accessibility audit passed (a11y)
- [ ] Responsive design tested on devices
- [ ] SEO meta tags added
- [ ] Error handling implemented
- [ ] Loading states working
- [ ] API error messages user-friendly

## Build Process

### Creating Production Build

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Output structure
dist/
├── index.html          # Main HTML file
├── assets/
│   ├── index-XXX.js    # Bundle with hash
│   ├── style-XXX.css   # Compiled CSS with hash
│   └── [other assets]
└── vite.svg
```

### Build Optimization

Vite automatically:
- ✅ Minifies JavaScript (removes dead code)
- ✅ Compresses CSS (removes unused styles)
- ✅ Optimizes images
- ✅ Adds content hashes to filenames
- ✅ Generates source maps

### Build Configuration

Edit `vite.config.js` for build optimization:

```javascript
export default {
  build: {
    minify: 'terser',           // JS minification
    sourcemap: false,            // Disable source maps in prod
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'router': ['react-router-dom'],
        }
      }
    },
    chunkSizeWarningLimit: 600,  // Warn if chunk > 600KB
  }
}
```

### Build Size Analysis

Check bundle size:

```bash
# Install analyzer (optional)
npm install -D rollup-plugin-visualizer

# Build with analysis
npm run build

# Open dist/stats.html to view breakdown
```

## Deployment Platforms

### Option 1: Vercel (Recommended)

Vercel is optimized for Next.js but works great with Vite + React.

#### Setup

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd Frontend
   vercel
   ```

3. **Follow prompts**
   - Link to GitHub repo
   - Select team/account
   - Configure environment variables

#### Vercel Configuration (`.vercelignore`)
```
node_modules/
.git/
.gitignore
README.md
DEVELOPMENT.md
```

#### Environment Variables
Set in Vercel dashboard:
- `VITE_API_BASE_URL`: Production API URL
- `VITE_APP_NAME`: Application name

#### Benefits
- ✅ Automatic deployments on git push
- ✅ Edge functions for API routes
- ✅ Built-in CDN and caching
- ✅ Serverless functions support
- ✅ Automatic HTTPS
- ✅ Preview deployments on PRs
- ✅ Analytics dashboard

#### Pricing: Free tier available

---

### Option 2: Netlify

Easy deployment with Git integration.

#### Setup

1. **Create Account**
   ```
   https://netlify.com/signup
   ```

2. **Install CLI**
   ```bash
   npm install -g netlify-cli
   ```

3. **Deploy**
   ```bash
   netlify deploy --prod
   ```

4. **Or Connect Repository**
   - Go to Netlify dashboard
   - Click "New site from Git"
   - Select GitHub/GitLab/Bitbucket
   - Configure build settings

#### Netlify Configuration (`netlify.toml`)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Environment Variables
Set in Netlify dashboard under Site Settings → Build & deploy

#### Benefits
- ✅ Free tier generous
- ✅ Git integration
- ✅ CDN included
- ✅ Automatic HTTPS
- ✅ Drag-and-drop deployment
- ✅ Form handling available
- ✅ Serverless functions

---

### Option 3: AWS S3 + CloudFront

For complete control and scalability.

#### Setup

1. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://military-asset-management
   ```

2. **Enable Static Hosting**
   - S3 → Bucket → Properties → Static website hosting
   - Index document: `index.html`
   - Error document: `index.html`

3. **Build and Upload**
   ```bash
   npm run build
   aws s3 sync dist/ s3://military-asset-management/
   ```

4. **Create CloudFront Distribution**
   - Origin: S3 bucket
   - Viewer policy: Redirect HTTP to HTTPS
   - Compress objects: Yes

#### Redirect Rule (for SPA routing)
```json
{
  "ErrorCode": 404,
  "ResponseCode": 200,
  "ResponsePagePath": "/index.html"
}
```

#### Benefits
- ✅ Highly scalable
- ✅ Global CDN (CloudFront)
- ✅ Pay-per-use pricing
- ✅ Complete control
- ✅ Integration with AWS services

#### Estimated Cost: $0-10/month for typical usage

---

### Option 4: Docker + Any Cloud

Deploy as containerized application.

#### Dockerfile
```dockerfile
# Build stage
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
server {
  listen 80;
  location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
  }
  location /api/ {
    proxy_pass http://backend:5000;
  }
}
```

#### Build and Run
```bash
docker build -t military-asset-management:latest .
docker run -p 80:80 military-asset-management:latest
```

#### Deploy to Cloud
- **Google Cloud Run**: Push image, deploy in seconds
- **AWS ECR**: Store image, deploy to ECS/EKS
- **Azure Container Instances**: Simple container deployment
- **DigitalOcean App Platform**: Git-to-deployment in minutes

---

## Environment Configuration

### Production Environment Variables

Create `.env.production`:

```env
# API Configuration
VITE_API_BASE_URL=https://api.yourdomain.com/api

# App Information
VITE_APP_NAME=Military Asset Management System
VITE_APP_VERSION=1.0.0

# Features
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true

# Security
VITE_API_TIMEOUT=30000
```

### Secure Variable Handling

1. **Never commit secrets**
   ```bash
   # .gitignore
   .env
   .env.*.local
   ```

2. **Use platform-specific secrets**
   - Vercel: Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy
   - Docker: Use `docker secrets` or `.env` file

3. **Rotate secrets regularly**
   - Update API keys monthly
   - Monitor access logs for anomalies

## Performance Optimization

### 1. Code Splitting

Vite automatically bundles smartly. Optimize with:

```javascript
// src/main.jsx
import { Suspense } from 'react';
import { lazy } from 'react';

const DashboardPage = lazy(() => import('@/pages/DashboardPage'));

<Suspense fallback={<Loading />}>
  <DashboardPage />
</Suspense>
```

### 2. Image Optimization

```javascript
// Instead of
<img src="/image.png" />

// Use
<img src={import.meta.url} />
// or use image CDN
<img src="https://cdn.example.com/image.webp" />
```

### 3. CSS Optimization

Built-in with Tailwind:
- Only includes used CSS classes
- Minifies automatically
- Version 3 supports JIT compilation

### 4. Asset Caching

Files with hashes are cached for 1 year:
```
index-a1b2c3d4.js  # Cached long-term
index.html         # Not cached (re-fetched)
```

### 5. Monitoring Performance

```javascript
// src/utils/metrics.js
export const trackMetrics = () => {
  window.addEventListener('load', () => {
    const perfData = window.performance.timing;
    const pageLoadTime = 
      perfData.loadEventEnd - perfData.navigationStart;
    
    console.log(`Page load time: ${pageLoadTime}ms`);
    
    // Send to analytics service
    analytics.event('page_load', {
      duration_ms: pageLoadTime
    });
  });
};
```

## Monitoring & Maintenance

### 1. Error Tracking

Setup Sentry (or similar):

```bash
npm install @sentry/react
```

```javascript
// src/main.jsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://your-sentry-dsn@sentry.io/project",
  environment: "production",
  tracesSampleRate: 0.1,
});
```

### 2. Performance Monitoring

Google Analytics:

```javascript
// src/utils/analytics.js
export const trackPageView = (pagePath) => {
  if (window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: pagePath
    });
  }
};
```

### 3. Uptime Monitoring

Services to monitor:
- **Ping.Gg**: Free uptime monitoring
- **UptimeRobot**: Comprehensive monitoring
- **Datadog/New Relic**: Enterprise monitoring

### 4. Log Monitoring

```javascript
// Centralized logging
const logger = {
  info: (msg, data) => console.log(msg, data),
  error: (msg, err) => {
    console.error(msg, err);
    // Send to logging service
    logToService('error', msg, err);
  },
  warn: (msg, data) => console.warn(msg, data),
};
```

### 5. Security Maintenance

- [ ] Update dependencies monthly: `npm update`
- [ ] Run security audit: `npm audit`
- [ ] Monitor dependency vulnerabilities
- [ ] Update API keys/tokens quarterly
- [ ] Review access logs monthly

### 6. Database & API Maintenance

Coordinate with backend team:
- [ ] API uptime > 99.9%
- [ ] Database backups scheduled daily
- [ ] Connection pooling configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured

## Rollback Procedure

### Vercel
```bash
# Redeploy previous version
vercel rollback
```

### Netlify
- Dashboard → Deploys → Select previous → Publish deploy

### Docker/Manual
```bash
# Keep previous versions tagged
docker pull military-asset-management:v1.0.0
docker run -d military-asset-management:v1.0.0
```

## Performance Benchmarks

Target metrics:

| Metric | Target | Measure |
|--------|--------|---------|
| First Contentful Paint (FCP) | < 2s | Lighthouse |
| Largest Contentful Paint (LCP) | < 2.5s | Lighthouse |
| Cumulative Layout Shift (CLS) | < 0.1 | Lighthouse |
| Time to Interactive (TTI) | < 3.5s | Lighthouse |
| Bundle Size | < 300KB | npm run build |

Check with:
```bash
npm run preview
# Then use Chrome DevTools → Lighthouse
```

## Cost Estimation

### Monthly Costs (Estimated)

| Platform | Free Tier | Paid Tier |
|----------|-----------|-----------|
| Vercel | Yes | $20-100/mo |
| Netlify | Yes | $20-150/mo |
| AWS S3+CF | No | $10-50/mo |
| DigitalOcean | No | $5-20/mo |

For a small team: **Free tier is sufficient initially**

## Deployment Checklist

- [ ] Build succeeds without warnings
- [ ] All environment variables set
- [ ] API endpoints tested
- [ ] HTTPS enabled
- [ ] Error pages configured
- [ ] Logging enabled
- [ ] Monitoring setup
- [ ] Backup/rollback plan ready
- [ ] Team notified of deployment
- [ ] Post-deployment smoke test passed

## Getting Help

- **Vercel Support**: https://vercel.com/support
- **Netlify Support**: https://www.netlify.com/support/
- **AWS Support**: https://aws.amazon.com/contact-us/

---

**Deployment Version**: 1.0.0
**Last Updated**: 2024
