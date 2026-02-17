export default function Controls({
  wpm,
  onWpmChange,
  onSetStart,
  onReset,
  setStartMode,
  hasPdf,
}) {
  return (
    <div className="controls">
      <div className="wpm-control">
        <label htmlFor="wpm-slider">WPM:</label>
        <input
          id="wpm-slider"
          type="range"
          min={100}
          max={1200}
          value={wpm}
          onChange={(e) => onWpmChange(Number(e.target.value))}
        />
        <span className="wpm-value">{wpm}</span>
      </div>
      <div className="buttons">
        <button
          type="button"
          onClick={onSetStart}
          disabled={!hasPdf}
          className={setStartMode ? 'active' : ''}
        >
          {setStartMode ? 'Click preview to set start' : 'Set Start'}
        </button>
        <button type="button" onClick={onReset} disabled={!hasPdf}>
          Reset
        </button>
      </div>
    </div>
  );
}
