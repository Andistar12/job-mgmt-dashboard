# User Story 04: Scaffold Frontend

## Story
**As a** developer
**I want** a React + TypeScript frontend scaffolded with proper structure
**So that** I can implement the UI components efficiently

## Acceptance Criteria
- [ ] React app created with Vite
- [ ] TypeScript configured with strict mode
- [ ] Bootstrap 5.3 included for styling
- [ ] Component structure created:
  - components/
  - pages/
  - utils/
- [ ] Dockerfile compiles successfully
- [ ] Build command produces optimized bundle
- [ ] Vite dev server runs on port 3000

## Context
- Frontend runs in Docker container on port 3000
- Uses React 18.x and TypeScript
- Bootstrap 5.3 for consistent styling
- API calls made to /api/ endpoint (backend)
- Development uses local API calls (CORS enabled on backend)

## Implementation Steps

### 1. Create Vite React TypeScript App
```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm install bootstrap@5.3
npm install axios
```

### 2. Configure Vite
Create `vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
})
```

### 3. Configure TypeScript
Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 4. Set up Bootstrap
```bash
npm install bootstrap@5.3
```

Update `index.css`:
```css
@import "bootstrap";
```

### 5. Create Component Structure
```
frontend/src/
├── components/
│   ├── JobTable.tsx
│   ├── CreateJobModal.tsx
│   ├── ViewJobModal.tsx
│   └── JobStatusSelector.tsx
├── pages/
│   ├── index.tsx
│   └── NotFound.tsx
├── utils/
│   ├── api.ts
│   └── constants.ts
└── App.tsx
```

### 6. Create API Utility
Create `frontend/src/utils/api.ts`:
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const jobApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/jobs/', { params }),
  create: (name: string) => api.post('/jobs/', { name }),
  update: (id: number, status: string) =>
    api.patch(`/jobs/${id}/`, { status_type: status }),
  delete: (id: number) => api.delete(`/jobs/${id}/`),
  details: (id: number) => api.get(`/jobs/${id}/`),
};
```

### 7. Create Constants
Create `frontend/src/utils/constants.ts`:
```typescript
export const STATUS_CHOICES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'RUNNING', label: 'Running' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
];

export const DEFAULT_PAGE_SIZE = 100;
export const MAX_PAGE_SIZE = 1000;
```

### 8. Create Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
```

### 9. Update package.json
```json
{
  "name": "job-management-frontend",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "bootstrap": "^5.3.3",
    "axios": "^1.7.2"
  }
}
```

## Test Verification

### Run tests to verify:
```bash
# Build frontend image
docker compose build frontend

# Check build output
docker compose exec frontend cat /app/dist/index.html

# Run dev server
docker compose up -d frontend
curl http://localhost:3000

# Verify static files served
docker compose logs frontend
```

---
**Status**: Pending
**Points**: 2
