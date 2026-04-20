# User Story 08: E2E Tests with Playwright

## Story
**As a** developer
**I want** comprehensive end-to-end tests using Playwright
**So that** the full user workflow is tested automatically

## Acceptance Criteria
- [ ] Playwright setup in testing container
- [ ] E2E test in `testing/tests/e2e/`
- [ ] Test creates new job
- [ ] Test verifies job appears in table
- [ ] Test updates job status
- [ ] Test verifies status change
- [ ] Test opens view job modal
- [ ] Test verifies job details
- [ ] Test deletes job
- [ ] Test verifies deletion
- [ ] All tests pass successfully

## Context
- Playwright running in separate Docker container
- Tests interact with running backend and frontend services
- Tests are deterministic and self-contained
- Use Playwright's auto-wait for reliability
- Run tests via `make test` command

## Implementation Steps

### 1. Create Testing Directory Structure
```bash
mkdir -p testing/tests/e2e
```

### 2. Create Playwright Configuration
Create `testing/playwright.config.ts`:
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: [
    {
      command: 'npm run dev',
      port: 3000,
      timeout: 120 * 1000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'python manage.py runserver 0.0.0.0:8000',
      port: 8000,
      timeout: 120 * 1000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
```

### 3. Create E2E Test

```typescript
// testing/tests/e2e/job-management.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Job Management Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Create new job and verify it appears in list', async ({ page }) => {
    const createButton = page.getByRole('button', { name: /Create New Job/i });
    const modal = page.getByRole('dialog');

    // Click create button
    await createButton.click();
    await expect(modal).toBeVisible();

    // Type job name
    const nameInput = modal.getByPlaceholder(/e\.g\., ML Model Training/i);
    await nameInput.fill('E2E Test Job');

    // Submit form
    const submitButton = modal.getByRole('button', { name: /Create Job/i });
    await submitButton.click();

    // Verify job appears
    await page.waitForTimeout(1000);
    expect(await page.getByText('E2E Test Job').isVisible()).toBeTruthy();
  });

  test('Update job status', async ({ page }) => {
    // Create a job first
    const createButton = page.getByRole('button', { name: /Create New Job/i });
    const modal = page.getByRole('dialog');

    await createButton.click();
    const nameInput = modal.getByPlaceholder(/e\.g\., ML Model Training/i);
    await nameInput.fill('Status Update Test');
    await modal.getByRole('button', { name: /Create Job/i }).click();

    // Find job and update status
    const jobRow = page.locator('table tbody tr').nth(0);
    const statusSelect = jobRow.getByRole('combobox');

    // Click status dropdown
    await statusSelect.click();
    await statusSelect.getByLabel('Running').click();

    // Verify status updated
    await page.waitForTimeout(500);
    expect(statusSelect).toHaveValue('RUNNING');
  });

  test('View job details', async ({ page }) => {
    // Create a job with details
    const createButton = page.getByRole('button', { name: /Create New Job/i });
    const modal = page.getByRole('dialog');

    await createButton.click();
    const nameInput = modal.getByPlaceholder(/e\.g\., ML Model Training/i);
    await nameInput.fill('View Details Test');
    await modal.getByRole('button', { name: /Create Job/i }).click();

    // Find job row
    const jobRow = page.locator('table tbody tr').nth(0);
    const jobName = jobRow.getByText('View Details Test');

    // Click job name to view details
    await jobName.click();

    // Wait for details modal
    await page.waitForTimeout(1000);
    expect(page.getByText('Job Details')).toBeVisible();
  });

  test('Delete job', async ({ page }) => {
    // Create a job
    const createButton = page.getByRole('button', { name: /Create New Job/i });
    const modal = page.getByRole('dialog');

    await createButton.click();
    const nameInput = modal.getByPlaceholder(/e\.g\., ML Model Training/i);
    await nameInput.fill('Delete Me');
    await modal.getByRole('button', { name: /Create Job/i }).click();

    // Wait for job to appear
    await page.waitForTimeout(500);

    // Find delete button
    const jobRow = page.locator('table tbody tr').nth(0);
    const deleteButton = jobRow.getByRole('button', { name: /Delete/i });
    await deleteButton.click();

    // Verify job deleted
    await page.waitForTimeout(500);
    expect(await page.getByText('Delete Me').isVisible()).toBeFalsy();
  });

  test('Complete user workflow: create, update, view, delete', async ({ page }) => {
    // Create job
    const createButton = page.getByRole('button', { name: /Create New Job/i });
    const modal = page.getByRole('dialog');

    await createButton.click();
    const nameInput = modal.getByPlaceholder(/e\.g\., ML Model Training/i);
    await nameInput.fill('Workflow Test Job');
    await modal.getByRole('button', { name: /Create Job/i }).click();

    // Verify job in table
    expect(await page.getByText('Workflow Test Job').isVisible()).toBeTruthy();

    // Update status
    const jobRow = page.locator('table tbody tr').nth(0);
    const statusSelect = jobRow.getByRole('combobox');
    await statusSelect.click();
    await statusSelect.getByLabel('Completed').click();

    // Verify status updated
    await statusSelect.evaluate((el) => {
      expect(el.value).toBe('COMPLETED');
    });

    // View job details
    const jobName = jobRow.getByText('Workflow Test Job');
    await jobName.click();

    // Verify details modal
    expect(page.getByText('Job Details')).toBeVisible();

    // Close modal
    await page.getByRole('button', { name: /X/ }).click();

    // Delete job
    const deleteButton = jobRow.getByRole('button', { name: /Delete/i });
    await deleteButton.click();

    // Verify deletion
    await page.waitForTimeout(500);
    expect(await page.getByText('Workflow Test Job').isVisible()).toBeFalsy();
  });
});
```

### 4. Create Playwright Dockerfile

```dockerfile
# testing/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 8000

CMD ["npm", "run", "test"]
```

### 5. Update package.json

```json
{
  "name": "job-management-testing",
  "version": "1.0.0",
  "scripts": {
    "test": "npx playwright test",
    "ui": "npx playwright test --ui"
  },
  "devDependencies": {
    "@playwright/test": "^1.40.1"
  },
  "dependencies": {
    "@playwright/test": "^1.40.1"
  }
}
```

### 6. Update docker-compose.yml

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - .env
    depends_on:
      - db
    networks:
      - app-network

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - app-network

  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=job_mgmt
      - POSTGRES_USER=django
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - app-network

  playwright:
    build: ./testing
    depends_on:
      - backend
      - frontend
    networks:
      - app-network

volumes:
  postgres-data:
```

### 7. Update Makefile

```makefile
test:
	docker compose up -d --build backend frontend
	docker compose logs -f backend frontend | grep -E "^(INFO|ERROR)"
	# Run E2E tests
	docker compose exec playwright npx playwright test
	docker compose down playwright
```

### 8. Create .env file

```env
DB_HOST=db
DB_NAME=job_mgmt
DB_USER=django
DB_PASSWORD=django_password
DJANGO_SECRET_KEY=django_insecure_default_key_change_in_production
ALLOWED_HOSTS=localhost,backend
```

## Test Verification

### Run tests to verify:
```bash
# Build and start all services
docker compose build
docker compose up -d

# Check services are running
docker compose ps

# Run E2E tests
docker compose exec playwright npx playwright test

# View test results
docker compose exec playwright npx playwright show-report

# Run with coverage
docker compose exec playwright npx playwright test --coverage

# View test traces
docker compose exec playwright npx playwright show-trace
```

---
**Status**: Pending
**Points**: 3
