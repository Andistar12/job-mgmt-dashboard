import JobStatusSelector from './JobStatusSelector'
import { Table, Button } from 'react-bootstrap'

interface JobTableProps {
  jobs: any[]
  loading: boolean
  onView: (job: any) => void
  onUpdateStatus: (id: number, status: string) => void
  onDelete: (job: any) => void
  onSort: (key: string) => void
  onRefresh: () => void
}

function JobTable({ jobs, loading, onView, onUpdateStatus, onDelete, onSort, onRefresh }: JobTableProps) {
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  if (loading) {
    return <div className="text-center mt-5">Loading jobs...</div>
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="text-center mt-5">
        <h5>No jobs found.</h5>
        <Button variant="outline-primary" onClick={onRefresh}>
          Refresh
        </Button>
      </div>
    )
  }

  return (
    <Table hover className="mb-3">
      <thead>
        <tr>
          <th onClick={() => onSort('id')}>ID</th>
          <th onClick={() => onSort('name')}>Name</th>
          <th>Status</th>
          <th onClick={() => onSort('created_at')}>Created At</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td className="text-truncate" title={job.id}>{job.id}</td>
            <td className="text-truncate" title={job.name}>{job.name}</td>
            <td>
              <JobStatusSelector
                status={job.current_status}
                onChange={(status) => onUpdateStatus(job.id, status)}
              />
            </td>
            <td>{formatDateTime(job.created_at)}</td>
            <td>
              <Button
                variant="info"
                size="sm"
                onClick={() => onView(job)}
                data-testid={`view-btn-${job.id}`}
                title="View Details"
              >
                View
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => onDelete(job)}
                data-testid={`delete-btn-${job.id}`}
                title="Delete Job"
              >
                Delete
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

export default JobTable
