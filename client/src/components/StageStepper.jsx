const STAGES = ['Requested', 'Assigned', 'En Route', 'In Progress', 'Completed'];

export default function StageStepper({ status }) {
  if (status === 'Cancelled') {
    return <span className="badge badge-danger">Cancelled</span>;
  }
  const activeIdx = STAGES.indexOf(status);
  return (
    <div className="stepper">
      {STAGES.map((st, idx) => {
        const cls = idx < activeIdx ? 'done' : idx === activeIdx ? 'current' : '';
        return (
          <div key={st} className={`step-pill ${cls}`}>
            {st}
          </div>
        );
      })}
    </div>
  );
}
