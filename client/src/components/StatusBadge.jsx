const colors = {
  low: 'green',
  done: 'green',
  medium: 'amber',
  in_progress: 'amber',
  high: 'red',
  review: 'blue',
  backlog: '',
};

export default function StatusBadge({ value }) {
  return (
    <span className={`badge ${colors[value] || ''}`}>
      {value.replace('_', ' ')}
    </span>
  );
}