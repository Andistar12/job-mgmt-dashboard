import { Modal, Form, Button } from 'react-bootstrap'

interface CreateJobModalProps {
  onClose: () => void
  onSubmit: (name: string) => void
  jobName: string
  onNameChange: (name: string) => void
  loading: boolean
  errorMessage: string
  onResetError: () => void
  show: boolean
}

function CreateJobModal({
  onClose,
  onSubmit,
  jobName,
  onNameChange,
  loading,
  errorMessage,
  onResetError,
  show,
}: CreateJobModalProps) {
  return (
    <Modal show={show} id="createJobModal" onClick={(e: MouseEvent) => e.stopPropagation()}>
      <Modal.Header closeButton data-testid="create-modal-header">
        <Modal.Title>Create New Job</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3" controlId="jobName">
            <Form.Label>Job Name</Form.Label>
            <Form.Control
              type="text"
              value={jobName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                onNameChange(e.target.value)
                onResetError()
              }}
              placeholder="Enter job name"
              data-testid="job-name-input"
            />
            {errorMessage && (
              <Form.Control.Feedback type="invalid">
                {errorMessage}
              </Form.Control.Feedback>
            )}
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} data-testid="cancel-btn">
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={() => onSubmit(jobName)}
          disabled={!jobName.trim() || loading}
          data-testid="create-btn"
        >
          {loading ? 'Creating...' : 'Create'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default CreateJobModal
