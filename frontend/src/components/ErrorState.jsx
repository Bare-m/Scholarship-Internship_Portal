function ErrorState({
  title = "Something went wrong",
  message = "Please try again later.",
}) {
  return (
    <section className="feedback-state feedback-state--error" role="alert">
      <h1>{title}</h1>
      <p>{message}</p>
    </section>
  );
}

export default ErrorState;
