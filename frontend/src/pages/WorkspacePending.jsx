import EmptyState from "../components/EmptyState";

function WorkspacePending({ role }) {
  return (
    <main className="workspace-pending">
      <EmptyState title={`${role} workspace`}>
        This area is ready for its owner&apos;s approved requirements.
      </EmptyState>
    </main>
  );
}

export default WorkspacePending;
