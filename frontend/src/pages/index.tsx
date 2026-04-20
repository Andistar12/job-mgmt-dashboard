import { useState, useEffect } from 'react'
import { Container, Navbar, Button, Dropdown, Modal, Row, Form, Pagination } from 'react-bootstrap'
import { jobApi } from '../utils/api'
import JobTable from '../components/JobTable'
import CreateJobModal from '../components/CreateJobModal'
import ViewJobModal from '../components/ViewJobModal'

type JobQueryParams = {
  page: number
  limit: number
  status?: string
  search?: string
  sort?: string
  order?: string
}

function index() {
  const [jobs, setJobs] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewingJob, setViewingJob] = useState<any>(null)
  const [newJobName, setNewJobName] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<any>(null)
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [queryParams, setQueryParams] = useState<JobQueryParams>({
    page: 1,
    limit: 50,
    status: '',
    search: '',
    sort: 'created_at',
    order: 'desc',
  })

  const fetchJobs = async (params?: JobQueryParams) => {
    setLoading(true)
    try {
      const query = params ?? queryParams
      const response = await jobApi.list(query)
      setJobs(response.data || null)
    } catch (error: any) {
      console.error('Error fetching jobs:', error)
      alert(error.response?.data?.message || 'Failed to fetch jobs')
    } finally {
      setLoading(false)
    }
  }

  // Fetch jobs when any query parameter changes
  useEffect(() => {
    fetchJobs()
  }, [queryParams])

  const totalPages = Math.ceil((jobs?.count || queryParams.limit) / queryParams.limit)

  const handleSort = (key: string) => {
    setQueryParams(prev => ({
      ...prev,
      sort: key,
      order: prev.sort === key && prev.order === 'asc' ? 'desc' : 'asc',
    }))
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQueryParams(prev => ({ ...prev, search: e.target.value }))
  }

  const handlePageChange = (selectedPage: number) => {
    setQueryParams(prev => ({
      ...prev,
      page: Math.max(1, Math.min(selectedPage, totalPages)),
    }))
  }

  const handleLimitChange = (limit: number) => {
    setQueryParams(prev => ({ ...prev, limit }))
  }

  const handleStatusFilterChange = (status: string) => {
    setQueryParams(prev => ({ ...prev, status }))
  }

  const handleCreateJob = async (name: string) => {
    try {
      setCreateLoading(true)
      setCreateError('')
      await jobApi.create(name)
      alert('Job created successfully!')
      fetchJobs()
      setShowCreateModal(false)
      setNewJobName('')
    } catch (error: any) {
      console.error('Error creating job:', error)
      setCreateError(error.response?.data?.error || 'Failed to create job')
    } finally {
      setCreateLoading(false)
    }
  }

  const handleViewJob = async (job: any) => {
    try {
      const response = await jobApi.details(job.id)
      setViewingJob(response.data)
      setShowViewModal(true)
    } catch (error: any) {
      console.error('Error fetching job details:', error)
      alert(error.response?.data?.error || 'Failed to fetch job details')
    }
  }

  const handleUpdateJobStatus = async (id: number, status: string) => {
    try {
      await jobApi.update(id, status)
      fetchJobs()
    } catch (error: any) {
      console.error('Error updating job status:', error)
      alert(error.response?.data?.error || 'Failed to update job status')
    }
  }

  const handleDeleteConfirm = (job: any) => {
    setDeleteConfirm(job)
  }

  const handleDeleteJob = async (job: any) => {
    try {
      await jobApi.delete(job.id)
      fetchJobs()
      alert('Job deleted successfully!')
    } catch (error: any) {
      console.error('Error deleting job:', error)
      alert(error.response?.data?.error || 'Failed to delete job')
    }
  }

  return (
    <Container fluid className="mt-4">
      <Navbar bg="primary" variant="dark" className="mb-4 p-3">
        <Navbar.Brand>Job Management Dashboard</Navbar.Brand>
      </Navbar>

      <Row className="g-3 mb-4">
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <Form.Control
            type="search"
            placeholder="Search jobs..."
            className="flex-grow-1"
            value={queryParams.search}
            onChange={handleSearch}
          />
          <Button variant="outline-primary" type="button" onClick={() => fetchJobs()}>
            Refresh
          </Button>
          <Dropdown>
            <Dropdown.Toggle variant="secondary" id="statusFilterDropdown">
              {queryParams.status || 'All'}
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item eventKey="" onClick={() => handleStatusFilterChange('')}>
                All Jobs
              </Dropdown.Item>
              <Dropdown.Item eventKey="PENDING" onClick={() => handleStatusFilterChange('PENDING')}>
                PENDING
              </Dropdown.Item>
              <Dropdown.Item eventKey="RUNNING" onClick={() => handleStatusFilterChange('RUNNING')}>
                RUNNING
              </Dropdown.Item>
              <Dropdown.Item eventKey="COMPLETED" onClick={() => handleStatusFilterChange('COMPLETED')}>
                COMPLETED
              </Dropdown.Item>
              <Dropdown.Item eventKey="FAILED" onClick={() => handleStatusFilterChange('FAILED')}>
                FAILED
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" id="limitDropdown">
              {queryParams.limit} / page
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item eventKey={5} onClick={() => handleLimitChange(5)}>5</Dropdown.Item>
              <Dropdown.Item eventKey={10} onClick={() => handleLimitChange(10)}>10</Dropdown.Item>
              <Dropdown.Item eventKey={25} onClick={() => handleLimitChange(25)}>25</Dropdown.Item>
              <Dropdown.Item eventKey={50} onClick={() => handleLimitChange(50)}>50</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <Button
            variant="primary"
            type="button"
            onClick={() => setShowCreateModal(true)}
            data-testid="create-job-btn"
          >
            Create Job
          </Button>
        </div>
      </Row>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <Modal show={!!deleteConfirm} onHide={() => setDeleteConfirm(null)}>
          <Modal.Header closeButton data-testid="delete-modal-header">
            <Modal.Title>Confirm Delete</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete the job <strong>{deleteConfirm.name}</strong>?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setDeleteConfirm(null)} data-testid="delete-cancel-btn">
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDeleteConfirm(null)
                handleDeleteJob(deleteConfirm)
              }}
              data-testid="delete-btn"
            >
              Delete
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Create Job Modal */}
      <CreateJobModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateJob}
        jobName={newJobName}
        onNameChange={setNewJobName}
        loading={createLoading}
        errorMessage={createError}
        onResetError={() => setCreateError('')}
      />

      {/* View Job Modal */}
      <ViewJobModal
        show={showViewModal}
        onClose={() => setShowViewModal(false)}
        job={viewingJob}
      />

      <div className="table-responsive" style={{ minHeight: 'calc(100vh - 300px)' }}>
        <JobTable
          jobs={jobs?.results || []}
          loading={loading}
          onView={handleViewJob}
          onUpdateStatus={handleUpdateJobStatus}
          onDelete={handleDeleteConfirm}
          onSort={handleSort}
          onRefresh={fetchJobs}
        />
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination className="mt-4 justify-content-end">
          <Pagination.First onClick={() => handlePageChange(1)} />
          <Pagination.Prev onClick={() => handlePageChange(Math.max(1, queryParams.page - 1))} disabled={queryParams.page === 1} />
          {[...Array(totalPages)].map((_, idx) => (
            <Pagination.Item
              key={idx}
              active={queryParams.page === idx + 1}
              onClick={() => handlePageChange(idx + 1)}
            >
              {idx + 1}
            </Pagination.Item>
          ))}
          <Pagination.Next onClick={() => handlePageChange(queryParams.page + 1)} disabled={queryParams.page === totalPages} />
          <Pagination.Last onClick={() => handlePageChange(totalPages)} />
        </Pagination>
      )}
    </Container>
  )
}

export default index
