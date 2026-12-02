function LoadingState({ message = "Loading..." }) {
  return (
    <div className="feedback-state feedback-state--loading" role="status" aria-live="polite">
      <span className="loading-indicator" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export default LoadingState;
