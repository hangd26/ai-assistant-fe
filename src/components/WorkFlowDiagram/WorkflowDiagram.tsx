import type { DiagramData } from '../../services/api'

interface Props { diagram: DiagramData }

export default function WorkflowDiagram({ diagram }: Props) {
  return (
    <section className="card workflow-card" aria-label="Trạng thái quy trình ticket">
      <div className="card-header">
        <div>
          <p className="eyebrow">Quy trình vận hành</p>
          <h2>Workflow</h2>
        </div>
      </div>
      <div className="workflow-track">
        <div className="workflow" role="list" aria-label="Các bước xử lý ticket">
          {diagram.nodes.map((node, index) => (
            <div className="workflow-step-wrap" key={node.id} role="listitem">
              {index > 0 && <span className="workflow-arrow" aria-hidden="true">→</span>}
              <span
                className={`workflow-node ${node.status}`}
                title={node.status}
                aria-current={node.status === 'current' ? 'step' : undefined}
              >
                {node.label}
              </span>
            </div>
          ))}
        </div>
        <p className="diagram-status">
          <span>Trạng thái hiện tại</span>
          <strong>{diagram.current_status}</strong>
        </p>
      </div>
    </section>
  )
}
