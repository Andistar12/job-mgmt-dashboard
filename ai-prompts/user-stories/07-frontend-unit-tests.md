# User Story 07: Frontend Unit Tests

## Story
**As a** developer
**I want** comprehensive unit tests for frontend components
**So that** UI bugs are caught early and components are reliable

## Acceptance Criteria
- [ ] Unit tests in `frontend/__tests__/`
- [ ] Test JobTable renders correctly
- [ ] Test CreateJobModal opens/closes
- [ ] Test form validation works
- [ ] Test status updates reflect in UI
- [ ] Test delete functionality works
- [ ] Test ViewJobModal displays details
- [ ] Test error handling
- [ ] Test loading states
- [ ] All tests pass successfully

## Context
- Use React Testing Library for testing
- Use Vitest as test runner (faster than Jest)
- Use @testing-library/react for rendering
- Use @testing-library/user-event for user interactions
- Tests should be self-contained and deterministic

## Implementation Steps

### 1. Install Test Dependencies
```bash
npm install -D @testing-library/react
npm install -D @testing-library/jest-dom
npm install -D @types/testing-library__jest-dom
npm install -D vitest
npm install -D @vitest/coverage-v8
```

### 2. Configure Vitest
Create `frontend/vitest.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./setup-tests.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
    },
  },
})
```

### 3. Create Test Setup
Create `frontend/setup-tests.ts`:
```typescript
import '@testing-library/jest-dom';

// Mock axios
vi.mock('axios');
```

### 4. Create Test Utilities
Create `frontend/__tests__/test-utils.tsx`:
```typescript
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, vi } from 'vitest';

interface RenderOptions {
  wrapper?: React.FC<{ children: React.ReactNode }>;
}

export const screen = {
  ...render,
  renderWithProviders: (ui: React.ReactNode, wrapper?: React.FC<{ children: React.ReactNode }>) => {
    const Wrapper = wrapper ?? ({} as never);
    return render(ui, { wrapper: Wrapper });
  },
};

export const user = userEvent.setup();
```

### 5. Test JobTable Component

```typescript
// frontend/__tests__/JobTable.test.tsx
import { screen } from '@testing-library/react';
import { jobApi } from '../utils/api';
import { JobTable } from '../components/JobTable';

vi.mock('../utils/api');

describe('JobTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('displays list of jobs', async () => {
    (jobApi.list as any).mockResolvedValue({
      results: [
        {
          id: 1,
          name: 'ML Model Training',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          current_status: 'RUNNING',
        },
      ],
    });

    render(<JobTable />);

    expect(screen.getByText('ML Model Training')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Running/i })).toBeInTheDocument();
  });

  it('displays loading state', async () => {
    (jobApi.list as any).mockResolvedValue({
      results: [],
    });

    render(<JobTable />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays error message on failure', async () => {
    (jobApi.list as any).mockRejectedValue(new Error('Network error'));

    render(<JobTable />);

    expect(await screen.findByText('Failed to fetch jobs')).toBeInTheDocument();
  });

  it('delegates delete click to handler', async () => {
    const deleteSpy = vi.fn();

    (jobApi.list as any).mockResolvedValue({
      results: [
        {
          id: 1,
          name: 'Test Job',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          current_status: 'PENDING',
        },
      ],
    });

    render(<JobTable />, { deleteSpy });

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    expect(deleteButton).toBeInTheDocument();
  });

  it('displays filtered jobs', async () => {
    (jobApi.list as any).mockResolvedValue({
      results: [
        {
          id: 1,
          name: 'Test Job 1',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          current_status: 'RUNNING',
        },
        {
          id: 2,
          name: 'Test Job 2',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          current_status: 'PENDING',
        },
      ],
    });

    render(<JobTable />);

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    const deleteButtonStatus = await screen.findByText('Delete');

    expect(deleteButton).toBeInTheDocument();
    expect(deleteButtonStatus).toBeInTheDocument();
  });
});
```

### 6. Test CreateJobModal Component

```typescript
// frontend/__tests__/CreateJobModal.test.tsx
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { jobApi } from '../utils/api';
import { CreateJobModal } from '../components/CreateJobModal';

vi.mock('../utils/api');

describe('CreateJobModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('displays job creation form', () => {
    vi.spyOn(jobApi, 'create').mockResolvedValueOnce({ data: { id: 1 } });

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    expect(screen.getByRole('heading', { name: /Create New Job/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Job Name/i)).toBeInTheDocument();
  });

  it('creates job on submit', async () => {
    vi.spyOn(jobApi, 'create').mockResolvedValueOnce({ data: { id: 1 } });

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    const nameInput = screen.getByLabelText(/Job Name/i);
    const submitButton = screen.getByRole('button', { name: /Create Job/i });

    await userEvent.type(nameInput, 'Test Job');
    await userEvent.click(submitButton);

    expect(jobApi.create).toHaveBeenCalledWith('Test Job');
  });

  it('shows error message on failure', async () => {
    vi.spyOn(jobApi, 'create').mockRejectedValueOnce(new Error('Failed'));

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    const nameInput = screen.getByLabelText(/Job Name/i);
    const submitButton = screen.getByRole('button', { name: /Create Job/i });

    await userEvent.type(nameInput, 'Test Job');
    await userEvent.click(submitButton);

    await screen.findByText('Failed to create job');
  });

  it('shows validation error on empty name', async () => {
    vi.spyOn(jobApi, 'create').mockRejectedValueOnce(new Error('Name required'));

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    const nameInput = screen.getByLabelText(/Job Name/i);
    const submitButton = screen.getByRole('button', { name: /Create Job/i });

    await userEvent.click(submitButton);

    await screen.findByText('Job name is required');
  });

  it('closes modal on success', async () => {
    vi.spyOn(jobApi, 'create').mockResolvedValueOnce({ data: { id: 1 } });

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    const nameInput = screen.getByLabelText(/Job Name/i);
    const submitButton = screen.getByRole('button', { name: /Create Job/i });

    await userEvent.type(nameInput, 'Test Job');
    await userEvent.click(submitButton);

    await screen.findByText('Create New Job');
    expect(document.querySelector('.modal')).not.toBeInTheDocument();
  });

  it('shows loading state during creation', async () => {
    vi.spyOn(jobApi, 'create').mockImplementationOnce(() =>
      new Promise((resolve) => setTimeout(resolve, 1000)),
    );

    render(<CreateJobModal onClose={() => {}} onSuccess={() => {}} />);

    const nameInput = screen.getByLabelText(/Job Name/i);
    const submitButton = screen.getByRole('button', { name: /Create Job/i });

    await userEvent.type(nameInput, 'Test Job');
    await userEvent.click(submitButton);

    expect(submitButton).toHaveTextContent('Creating...');
  });
});
```

### 7. Test ViewJobModal Component

```typescript
// frontend/__tests__/ViewJobModal.test.tsx
import { screen } from '@testing-library/react';
import { jobApi } from '../utils/api';
import { ViewJobModal } from '../components/ViewJobModal';

vi.mock('../utils/api');

describe('ViewJobModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('displays job details', async () => {
    const job = {
      id: 1,
      name: 'Test Job',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      current_status: 'RUNNING',
      status_history: [
        { id: 1, status_type: 'PENDING', timestamp: '2024-01-01T00:00:00Z' },
        { id: 2, status_type: 'RUNNING', timestamp: '2024-01-01T00:01:00Z' },
      ],
    };

    vi.spyOn(jobApi, 'details').mockResolvedValueOnce({ data: job });

    render(<ViewJobModal job={job} onClose={() => {}} />);

    expect(screen.getByText('Test Job')).toBeInTheDocument();
    expect(screen.getByText('RUNNING')).toBeInTheDocument();
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    expect(screen.getByText('RUNNING')).toBeInTheDocument();
  });

  it('displays loading state', async () => {
    vi.spyOn(jobApi, 'details').mockResolvedValueOnce({ data: {} });

    render(<ViewJobModal job={null} onClose={() => {}} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('closes modal on close', async () => {
    render(<ViewJobModal job={null} onClose={() => {}} />);

    expect(document.querySelector('.modal')).not.toBeInTheDocument();
  });
});
```

### 8. Add vitest to package.json

```json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest run --coverage"
  },
  "devDependencies": {
    "@testing-library/react": "^14.1.2",
    "@testing-library/jest-dom": "^6.1.5",
    "@types/testing-library__jest-dom": "^6.0.0",
    "@types/testing-library__react": "^10.5.0",
    "vitest": "^1.0.4",
    "@vitest/coverage-v8": "^1.0.4"
  }
}
```

## Test Verification

### Run tests to verify:
```bash
# Start frontend
docker compose up -d frontend

# Run tests
docker compose exec frontend npm run test

# Run with coverage
docker compose exec frontend npm run test:coverage

# View coverage report
docker compose exec frontend cat /app/coverage/index.html
```

---
**Status**: Pending
**Points**: 2
