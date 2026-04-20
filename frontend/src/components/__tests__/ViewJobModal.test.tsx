import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import ViewJobModal from '../ViewJobModal'

const mockJob = {
  id: 1,
  name: 'Test Job',
  current_status: 'RUNNING',
  status_type: 'RUNNING',
  created_at: '2024-01-01T10:00:00Z',
  updated_at: '2024-01-01T11:00:00Z',
  status_history: [
    { status_type: 'PENDING', timestamp: '2024-01-01T09:00:00Z' },
    { status_type: 'RUNNING', timestamp: '2024-01-01T10:00:00Z' },
  ],
}

describe('ViewJobModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders job details when show and job are provided', () => {
    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={mockJob}
      />
    )

    expect(screen.getByText('Job Details')).toBeInTheDocument()
    expect(screen.getByText('Test Job')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('renders nothing when show is false', () => {
    const { container } = render(
      <ViewJobModal
        show={false}
        onClose={() => {}}
        job={mockJob}
      />
    )

    expect(container.firstChild).toBeNull()
  })

  it('renders empty state when job is null', () => {
    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={null}
      />
    )

    // Modal still renders but with empty/unknown title
    expect(screen.getByText('Job Details')).toBeInTheDocument()
  })

  it('renders status history when available', () => {
    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={mockJob}
      />
    )

    expect(screen.getByText('Status History')).toBeInTheDocument()
    expect(screen.getByText('PENDING')).toBeInTheDocument()
    // There's already one RUNNING from current_status, check for PENDING in history
    const runningElements = screen.getAllByText('RUNNING')
    expect(runningElements).toHaveLength(2)
  })

  it('does not render status history when not available', () => {
    const jobWithoutHistory = {
      ...mockJob,
      status_history: [],
    }

    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={jobWithoutHistory}
      />
    )

    expect(screen.queryByText('Status History')).not.toBeInTheDocument()
  })

  it('closes modal when close button is clicked', () => {
    const onClose = vi.fn()

    render(
      <ViewJobModal
        show={true}
        onClose={onClose}
        job={mockJob}
      />
    )

    const closeButton = screen.getByTestId('close-btn')
    fireEvent.click(closeButton)

    expect(onClose).toHaveBeenCalled()
  })

  it('renders job name correctly', () => {
    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={mockJob}
      />
    )

    expect(screen.getByText('Test Job')).toBeInTheDocument()
  })

  it('handles job without updated_at', () => {
    const jobWithoutUpdated = {
      ...mockJob,
      updated_at: null,
    }

    render(
      <ViewJobModal
        show={true}
        onClose={() => {}}
        job={jobWithoutUpdated}
      />
    )

    expect(screen.getByText('Never')).toBeInTheDocument()
  })
})
