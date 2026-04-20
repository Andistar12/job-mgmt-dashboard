import { test, expect } from '@playwright/test';

test.describe('Job Management Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the page to fully load and verify it's rendered
    await expect(page.getByText('Job Management Dashboard')).toBeVisible();

    // Override localhost to point to backend for E2E tests
    await page.route('**/api/**', route => {
      const url = new URL(route.request().url());

      // Change the hostname
      if (url.hostname === "localhost") {
        url.hostname = "backend"
      }

      // Continue the request with the new URL
      route.continue({ url: url.toString() });
    });
  });

  test('create new job and verify it appears in list', async ({ page }) => {
    // Click the Create Job button
    const createButton = page.getByTestId('create-job-btn');
    await expect(createButton).toBeVisible();
    await createButton.click();

    // Wait for modal animation to complete
    await page.waitForTimeout(2000);

    // Verify modal is visible
    const modal = page.getByTestId('create-modal-header');
    await expect(modal).toBeVisible();

    // Type job name
    const nameInput = page.getByTestId('job-name-input');
    await nameInput.fill('E2E Test Job');

    // Blur the input to trigger validation (React needs to re-render to check disabled state)
    await nameInput.blur();

    // Wait for create button to become enabled
    await page.getByTestId('create-btn').isEnabled();

    // Wait for any animations/React to settle
    await page.waitForTimeout(500);

    // Submit form
    await page.getByTestId('create-btn').click();

    // Wait for modal to close
    await page.waitForTimeout(500);

    // Verify job appears in table - find by job name (first matching row)
    await expect(page.locator('tr').filter({ hasText: 'E2E Test Job' }).first()).toBeVisible();
  });

  test('view job details', async ({ page }) => {
    // Create a job
    const createButton = page.getByTestId('create-job-btn');
    await expect(createButton).toBeVisible();
    await createButton.click();

    // Wait for modal animation to complete
    await page.waitForTimeout(2000);

    const nameInput = page.getByTestId('job-name-input');
    await nameInput.fill('View Details Test');

    // Blur the input to trigger validation
    await nameInput.blur();

    // Wait for create button to become enabled
    await page.getByTestId('create-btn').isEnabled();

    // Wait for any animations/React to settle
    await page.waitForTimeout(500);

    // Submit form
    await page.getByTestId('create-btn').click();

    // Wait for modal to close
    await page.waitForTimeout(500);

    // Find first job row and click view button by ID
    const jobRow = page.locator('table tbody tr').nth(0);
    const jobId = await jobRow.locator('td:first-child').textContent();
    const viewButton = jobRow.getByTestId(`view-btn-${jobId}`);
    await viewButton.click();

    // Wait for details modal
    await expect(page.getByText('Job Details')).toBeVisible();
  });
});
