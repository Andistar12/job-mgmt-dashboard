import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import CreateJobModal from '../CreateJobModal'

const mockOnSubmit = vi.fn()
const mockOnClose = vi.fn()
const mockOnNameChange = vi.fn()
const mockOnResetError = vi.fn()

describe('CreateJobModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders job creation form when show is true', () => {
    render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName=""
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    expect(screen.getByText('Create New Job')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/enter job name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create/i })).toBeInTheDocument()
  })

  it('renders nothing when show is false', () => {
    const { container } = render(
      <CreateJobModal
        show={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName=""
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    expect(container.firstChild).toBeNull()
  })

  it('calls onSubmit when create button is clicked', () => {
    render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName="Test Job"
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    const createButton = screen.getByRole('button', { name: /create/i })
    fireEvent.click(createButton)

    expect(mockOnSubmit).toHaveBeenCalledWith('Test Job')
  })

  it('disables create button when loading is true', () => {
    const { getByRole } = render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName="Test Job"
        onNameChange={mockOnNameChange}
        loading={true}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    const createButton = getByRole('button', { name: /creating/i })
    expect(createButton).toBeDisabled()
  })

  it('shows error message when errorMessage is provided', () => {
    render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName="Test Job"
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage="Name is required"
        onResetError={mockOnResetError}
      />
    )

    expect(screen.getByText('Name is required')).toBeInTheDocument()
  })

  it('closes modal when cancel button is clicked', () => {
    render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        jobName="Test Job"
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    fireEvent.click(cancelButton)

    expect(mockOnClose).toHaveBeenCalled()
  })

  it('handles empty job name', () => {
    const onSubmit: typeof mockOnSubmit = vi.fn()

    render(
      <CreateJobModal
        show={true}
        onClose={mockOnClose}
        onSubmit={onSubmit}
        jobName=""
        onNameChange={mockOnNameChange}
        loading={false}
        errorMessage=""
        onResetError={mockOnResetError}
      />
    )

    const createButton = screen.getByRole('button', { name: /create/i })
    expect(createButton).toBeDisabled()
  })
})
