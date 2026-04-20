import { Dropdown } from 'react-bootstrap'

interface JobStatusSelectorProps {
  status: string
  onChange: (status: string) => void
}

function JobStatusSelector({ status, onChange }: JobStatusSelectorProps) {
  return (
    <Dropdown>
      <Dropdown.Toggle variant="outline-primary" id="statusSelector">
        {status}
      </Dropdown.Toggle>
      <Dropdown.Menu>
        {['PENDING', 'RUNNING', 'COMPLETED', 'FAILED'].map((value) => (
          <Dropdown.Item
            key={value}
            onClick={() => onChange(value)}
          >
            {value}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}

export default JobStatusSelector
