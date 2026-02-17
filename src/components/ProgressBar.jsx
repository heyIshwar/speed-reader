export default function ProgressBar({ current, total }) {
  const percent = total > 0 ? (current / total) * 100 : 0;
  const formatted = percent.toFixed(3);

  return (
    <div className="progress-bar">
      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="progress-bar-label">{formatted}%</span>
    </div>
  );
}
