# User Story 05: Connect Frontend Components

## Story
**As a** developer
**I want** all frontend components connected to backend API
**So that** the full CRUD workflow is functional

## Acceptance Criteria
- [ ] JobTable displays list of jobs from API
- [ ] JobTable implements pagination
- [ ] CreateJobModal opens on create button click
- [ ] CreateJobModal submits to POST /api/jobs/
- [ ] CreateJobModal validates name is non-empty
- [ ] JobStatusSelector updates status via PATCH
- [ ] JobStatusSelector reflects current status
- [ ] Delete button removes job from table
- [ ] ViewJobModal displays job details
- [ ] All API call errors are handled gracefully
- [ ] UI updates after CRUD operations

## Context
- Components use React hooks for state management
- Bootstrap 5 for consistent styling
- Axios for API calls
- Error boundaries for failure handling
- Loading states during API calls

## Implementation Steps

### 1. Create JobTable Component

```typescript
// frontend/src/components/JobTable.tsx
import React, { useState, useEffect } from 'react';
import { jobApi, STATUS_CHOICES } from '../utils';

interface Job {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  current_status: string;
}

export const JobTable: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await jobApi.list({ page, limit });
      setJobs(response.results);
    } catch (err) {
      setError('Failed to fetch jobs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, limit]);

  const handleDelete = async (id: number) => {
    try {
      await jobApi.delete(id);
      fetchJobs();
    } catch (err) {
      setError('Failed to delete job');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await jobApi.update(id, status);
      fetchJobs();
    } catch (err) {
      setError('Failed to update job status');
    }
  };

  return (
    <table className="table table-striped">
      <thead>
        <tr>
          <th>Name</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {jobs.map(job => (
          <tr key={job.id}>
            <td>{job.name}</td>
            <td>
              <select
                value={job.current_status}
                onChange={(e) =>
                  handleStatusChange(job.id, e.target.value)
                }
              >
                {STATUS_CHOICES.map(choice => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </td>
            <td>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
```

### 2. Create CreateJobModal Component

```typescript
// frontend/src/components/CreateJobModal.tsx
import React, { useState } from 'react';
import { jobApi } from '../utils';

interface CreateJobModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateJobModal: React.FC<CreateJobModalProps> = ({ onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Job name is required');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await jobApi.create(name.trim());
      onSuccess();
      setName('');
      onClose();
    } catch (err) {
      setError('Failed to create job');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal show" style={{ display: 'block' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Create New Job</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="jobName" className="form-label">Job Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="jobName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., ML Model Training"
                />
                {error && <div className="text-danger">{error}</div>}
              </div>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create Job'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 3. Create ViewJobModal Component

```typescript
// frontend/src/components/ViewJobModal.tsx
import React, { useState, useEffect } from 'react';
import { jobApi } from '../utils';

interface Job {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  current_status: string;
  status_history: Array<{ status_type: string; timestamp: string }>;
}

interface ViewJobModalProps {
  job: Job | null;
  onClose: () => void;
}

export const ViewJobModal: React.FC<ViewJobModalProps> = ({ job, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (job) {
      fetchJobDetails(job.id);
    }
  }, [job]);

  const fetchJobDetails = async (id: number) => {
    try {
      setIsLoading(true);
      const response = await jobApi.details(id);
      setJob(response);
    } catch (err) {
      setError('Failed to fetch job details');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      PENDING: 'secondary',
      RUNNING: 'info',
      COMPLETED: 'success',
      FAILED: 'danger',
    };
    return <span className={`badge bg-${badges[status] || 'secondary'}`}>{status}</span>;
  };

  return (
    <div className="modal show" style={{ display: job ? 'block' : 'none' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Job Details</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {job && (
              <>
                <h6>Basic Info</h6>
                <p><strong>Name:</strong> {job.name}</p>
                <p><strong>Status:</strong> {getStatusBadge(job.current_status)}</p>
                <p><strong>Created:</strong> {new Date(job.created_at).toLocaleString()}</p>
                <p><strong>Updated:</strong> {new Date(job.updated_at).toLocaleString()}</p>

                <h6>Status History</h6>
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {job.status_history.map((entry) => (
                      <tr key={entry.id}>
                        <td>{getStatusBadge(entry.status_type)}</td>
                        <td>{new Date(entry.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 4. Create Main Page

```typescript
// frontend/src/pages/index.tsx
import React, { useState } from 'react';
import { JobTable, CreateJobModal, ViewJobModal } from '../components';

export const App: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);

  return (
    <div className="container mt-4">
      <h1>Job Management Dashboard</h1>

      <div className="mb-4">
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          + Create New Job
        </button>
      </div>

      <JobTable />

      {showCreateModal && (
        <CreateJobModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {}}
        />
      )}

      {selectedJob && (
        <ViewJobModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
};
```

### 5. Update App.tsx

```typescript
// frontend/src/App.tsx
import React from 'react';
import { App } from './pages/index';

export default function App() {
  return <App />;
}
```

### 6. Update index.css

```css
/* frontend/src/index.css */
body {
  margin: 0;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

.container {
  max-width: 1200px;
}
```

## Test Verification

### Run tests to verify:
```bash
# Start both services
docker compose up -d backend frontend

# Test creating a job
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Job"}'

# Verify frontend displays job
docker compose exec frontend cat /app/dist/index.html | grep -i "Test Job"

# Test error handling
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{}'

# Run frontend tests
docker compose exec frontend npm run test
```

---
**Status**: Pending
**Points**: 3
