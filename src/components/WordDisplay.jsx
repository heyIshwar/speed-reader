export default function WordDisplay({ word, isPaused, onTogglePause }) {
  return (
    <div
      className="word-display"
      onClick={onTogglePause}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === ' ' && onTogglePause?.()}
      aria-label={isPaused ? 'Click to resume' : 'Click to pause'}
    >
      {isPaused && (
        <div className="paused-badge" aria-hidden>
          Paused
        </div>
      )}
      <div className="word-content">
        {word ?? '—'}
      </div>
    </div>
  );
}
