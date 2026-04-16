# Frontend Development Guide

Quick start guide and common commands for frontend development.

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
cd Frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

Server runs on `http://localhost:3000`

### 3. Open in Browser
```
http://localhost:3000
```

Demo credentials:
- Email: `admin@base.mil`
- Password: `Admin123`

## Available Scripts

### Development
```bash
npm run dev              # Start dev server with HMR
npm run dev -- --host   # Accessible from network
npm run dev -- --port 4000  # Use different port
```

### Building
```bash
npm run build           # Create production build
npm run build -- --outDir dist  # Custom output directory
npm run preview        # Preview production build locally
```

### Code Quality
```bash
npm run lint           # Run ESLint
npm run format         # Format code with Prettier
```

### Testing
```bash
npm run test           # Run unit tests
npm run test:watch    # Watch mode for development
npm run test:coverage # Generate coverage report
```

## Project Setup Checklist

- [ ] Node.js 16+ installed
- [ ] Project dependencies installed (`npm install`)
- [ ] Backend API running on `http://localhost:5000`
- [ ] Environment variables configured (`.env` file)
- [ ] Database seeded with test data
- [ ] Can access http://localhost:3000 in browser

## Common Development Tasks

### Running Frontend Only

```bash
npm run dev
```

Frontend connects to backend API at http://localhost:5000/api (configured in `.env`)

### Running Full Stack

Terminal 1 - Backend:
```bash
cd ../Backend
npm start
```

Terminal 2 - Frontend:
```bash
cd Frontend
npm run dev
```

Then access: http://localhost:3000

### Working with Tailwind CSS

Classes are automatically processed. No manual compilation needed.

**Custom Utility Classes**:
Edit `src/index.css` and add custom `@apply` rules:

```css
@layer utilities {
  @apply custom-class {
    /* custom styles */
  }
}
```

### Working with Components

Component pattern used throughout:
```javascript
// src/pages/MyPage.jsx
import { Button } from '@/components/ui/Button';

export const MyPage = () => {
  return <Button>Click me</Button>;
};
```

### Debugging

#### Browser DevTools
Open Developer Tools (F12) to inspect:
- React component hierarchy (React DevTools extension)
- Network requests and responses
- Console errors and warnings
- Application state in storage

#### VS Code Debugger
Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}/Frontend",
      "sourceMaps": true
    }
  ]
}
```

Start debugging:
1. Set breakpoints in VS Code
2. Run debug configuration
3. App opens in Chrome
4. Breakpoints trigger in VS Code

#### Console Logging
```javascript
// Enhanced logging utility
const logger = {
  info: (msg, data) => console.log('ℹ️', msg, data),
  error: (msg, err) => console.error('❌', msg, err),
  success: (msg, data) => console.log('✅', msg, data),
};

logger.info('Loading assets...', assets);
```

## Hot Module Replacement (HMR)

Vite automatically reloads modules on save:

- **Component changes**: Instant update in browser
- **Style changes**: Injected without reload
- **State preserved**: Component state maintained during HMR

If HMR fails:
1. Check browser console for errors
2. Refresh page manually (F5)
3. Restart dev server: `npm run dev`

## API Integration Testing

### Test with curl (from backend API docs)

```bash
# Login and get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@base.mil","password":"Admin123"}'

# Use token in requests
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/assets
```

### Browser Network Tab

Monitor API calls:
1. Open DevTools (F12)
2. Go to Network tab
3. Perform actions in app
4. Click request to see details
5. Check Response and Headers tabs

### Common API Issues

**401 Unauthorized**: Token expired or invalid
- Solution: Login again, token auto-stored in cookie

**CORS Error**: Backend CORS not configured
- Solution: Ensure backend has `http://localhost:3000` in CORS origins

**Connection Refused**: Backend not running
- Solution: Start backend: `npm start` (in Backend folder)

## Environment Variables

Create or edit `.env`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5000/api

# App Information
VITE_APP_NAME=Military Asset Management System
VITE_APP_VERSION=1.0.0

# Optional: Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_NOTIFICATIONS=true
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const appName = import.meta.env.VITE_APP_NAME;
```

## Performance Tips

### During Development

- Use React DevTools to identify re-renders
- Check Chrome DevTools Performance tab
- Use `console.time()` for timing benchmarks
- Monitor Network tab for unnecessary requests

### Optimization Patterns

**Memoization**:
```javascript
import { memo } from 'react';

const ExpensiveComponent = memo(({ data }) => {
  return <div>{data}</div>;
});
```

**Code Splitting**:
```javascript
const HeavyComponent = React.lazy(() => import('./Heavy'));

<Suspense fallback={<Spinner />}>
  <HeavyComponent />
</Suspense>
```

**API Caching**:
```javascript
const cache = new Map();

async function fetchData(url) {
  if (cache.has(url)) return cache.get(url);
  const data = await fetch(url).then(r => r.json());
  cache.set(url, data);
  return data;
}
```

## Dependency Management

### Add Dependencies
```bash
npm install package-name
npm install --save-dev dev-package  # Dev dependencies
```

### Update Dependencies
```bash
npm update                    # Update all
npm update package-name       # Update specific
npm outdated                  # Check outdated packages
```

### Remove Dependencies
```bash
npm uninstall package-name
```

### Check Security Issues
```bash
npm audit                     # Check vulnerabilities
npm audit fix                 # Auto-fix where possible
```

## File Naming Conventions

| File Type | Convention | Example |
|-----------|-----------|---------|
| React Components | PascalCase.jsx | `AssetsPage.jsx` |
| Utilities | camelCase.js | `apiService.js` |
| Hooks | camelCase.js | `useForm.js` |
| Styles | camelCase.css | `global.css` |
| Constants | UPPER_SNAKE_CASE.js | `API_ENDPOINTS.js` |
| Tests | .test.js or .spec.js | `Button.test.js` |

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/asset-search

# Make changes and commit
git add .
git commit -m "feat: add asset search functionality"

# Push and create PR
git push origin feature/asset-search
```

## Troubleshooting Development

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- --port 4000
```

### Node Modules Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Module Not Found Errors
```bash
# Check import paths start with @/
// Correct
import { Button } from '@/components/ui/Button';

// Wrong
import { Button } from '../components/ui/Button';
```

### Build Fails
```bash
# Clear Vite cache
rm -rf dist/

# Check for syntax errors
npm run lint

# Rebuild
npm run build
```

## Browser Compatibility

Supported browsers:
- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: Last 1-2 years

## Resources for Developers

- **React Docs**: https://react.dev
- **Vite Docs**: https://vitejs.dev/guide/
- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com/
- **React Router**: https://reactrouter.com/en/main
- **Axios**: https://axios-http.com/docs/intro

## Next Steps

1. ✅ Start dev server: `npm run dev`
2. ✅ Log in with demo credentials
3. ✅ Explore application features
4. ✅ Review component source code
5. ✅ Make first change and see HMR in action

---

**Happy Coding!** 🚀
