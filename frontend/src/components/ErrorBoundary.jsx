import { Component } from "react";
import ErrorState from "./ErrorState";

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Unhandled application error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState message="The application encountered an unexpected error." />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
