import { useContext } from "react";
import StudentDemoContext from "./studentContext";

export function useStudentDemo() {
  const context = useContext(StudentDemoContext);
  if (!context) {
    throw new Error("useStudentDemo must be used within StudentDemoProvider.");
  }
  return context;
}
