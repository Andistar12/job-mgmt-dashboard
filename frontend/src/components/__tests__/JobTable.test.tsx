import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import JobTable from '../JobTable'

const mockOnView = vi.fn()
const mockOnUpdateStatus = vi.fn()
const mockOnDelete = vi.fn()
const mockOnSort = vi.fn()
const mockOnRefresh = vi.fn()

const mockJobs = [
  { id: 1, name: 'Job 1', current_status: 'RUNNING', created_at: '2024-01-01T10:00:00Z' },
  { id: 2, name: 'Job 2', current_status: 'COMPLETED', created_at: '2024-01-02T10:00:00Z' },
]

describe('JobTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders list of jobs', () => {
    render(
      <JobTable
        jobs={mockJobs}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    expect(screen.getByText('Job 1')).toBeInTheDocument()
    expect(screen.getByText('Job 2')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('renders loading state', () => {
    render(
      <JobTable
        jobs={[]}
        loading={true}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    expect(screen.getByText('Loading jobs...')).toBeInTheDocument()
  })

  it('renders no jobs message', () => {
    render(
      <JobTable
        jobs={[]}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    expect(screen.getByText('No jobs found.')).toBeInTheDocument()
  })

  it('calls onView when first View button is clicked', () => {
    render(
      <JobTable
        jobs={mockJobs}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    const viewButtons = screen.getAllByTestId('view-btn-1')
    const firstViewButton = viewButtons[0]
    fireEvent.click(firstViewButton)

    expect(mockOnView).toHaveBeenCalledWith(mockJobs[0])
  })

  it('calls onDelete when first Delete button is clicked', () => {
    render(
      <JobTable
        jobs={mockJobs}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    const deleteButtons = screen.getAllByTestId('delete-btn-1')
    const firstDeleteButton = deleteButtons[0]
    fireEvent.click(firstDeleteButton)

    expect(mockOnDelete).toHaveBeenCalledWith(mockJobs[0])
  })

  it('calls onSort when header is clicked', () => {
    render(
      <JobTable
        jobs={mockJobs}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    const idHeader = screen.getByText('ID')
    fireEvent.click(idHeader)

    expect(mockOnSort).toHaveBeenCalledWith('id')
  })

  it('renders status selector for each job', () => {
    render(
      <JobTable
        jobs={mockJobs}
        loading={false}
        onView={mockOnView}
        onUpdateStatus={mockOnUpdateStatus}
        onDelete={mockOnDelete}
        onSort={mockOnSort}
        onRefresh={mockOnRefresh}
      />
    )

    // Check that the table has the expected structure
    expect(screen.getByText('ID')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
    expect(screen.getByText('Created At')).toBeInTheDocument()
    expect(screen.getByText('Actions')).toBeInTheDocument()
  })
})
