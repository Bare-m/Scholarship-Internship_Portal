function EmptyState({ title, children }) {
  return (
    <section className="feedback-state feedback-state--empty" role="status">
      <h1>{title}</h1>
      <p>{children}</p>
    </section>
  );
}

export default EmptyState;
