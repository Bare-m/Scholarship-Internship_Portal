function ContentCard({
  actions,
  bodyClassName = "",
  children,
  className = "",
  title,
  titleLevel = 2,
}) {
  const Heading = titleLevel === 1 ? "h1" : titleLevel === 3 ? "h3" : "h2";

  return (
    <article className={`content-card ${className}`.trim()}>
      <header className="content-card-header">
        <Heading>{title}</Heading>
        {actions && (
          <div className="content-card-header-actions">{actions}</div>
        )}
      </header>
      <div className={`content-card-body ${bodyClassName}`.trim()}>
        {children}
      </div>
    </article>
  );
}

export default ContentCard;
