import { Modal, Button, Table } from 'react-bootstrap'

interface ViewJobModalProps {
  onClose: () => void
  job?: any | undefined
  show: boolean
}

function ViewJobModal({ onClose, job, show }: ViewJobModalProps) {
  const statusHistory = job?.status_history || []

  return (
    <Modal show={show} id="viewJobModal" onClick={(e: MouseEvent) => e.stopPropagation()}>
      <Modal.Header data-testid="view-modal-header">
        <Modal.Title>Job Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Table borderless className="mb-3">
          <tbody>
            <tr>
              <th className="col-sm-3">ID</th>
              <td className="col-sm-9">{job?.id}</td>
            </tr>
            <tr>
              <th className="col-sm-3">Name</th>
              <td className="col-sm-9">{job?.name}</td>
            </tr>
            <tr>
              <th className="col-sm-3">Status</th>
              <td className="col-sm-9">{job?.current_status}</td>
            </tr>
            <tr>
              <th className="col-sm-3">Created At</th>
              <td className="col-sm-9">{new Date(job?.created_at).toLocaleString()}</td>
            </tr>
            <tr>
              <th className="col-sm-3">Updated At</th>
              <td className="col-sm-9">
                {job?.updated_at ? new Date(job.updated_at).toLocaleString() : 'Never'}
              </td>
            </tr>
          </tbody>
        </Table>

        {statusHistory.length > 0 && (
          <div className="mt-4">
            <h6>Status History</h6>
            <Table borderless size="sm">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Updated At</th>
                </tr>
              </thead>
              <tbody>
                {statusHistory.map((entry: any, index: number) => (
                  <tr key={index}>
                    <td>{entry.status_type}</td>
                    <td>{entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} data-testid="close-btn">
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ViewJobModal
