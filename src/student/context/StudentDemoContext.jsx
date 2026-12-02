import { useState } from "react";
import StudentDemoContext from "./studentContext";
import initialApplications from "../mocks/applications";
import initialBookmarks from "../mocks/bookmarks";
import studentAccount from "../mocks/account";
import studentProfile from "../mocks/profile";
import opportunities from "../mocks/opportunities";

function createDemoId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudentDemoProvider({ children }) {
  const [profile, setProfile] = useState(studentProfile);
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [applications, setApplications] = useState(initialApplications);
  const [documents, setDocuments] = useState({
    "application-techo": [
      {
        id: "document-techo-transcript",
        name: "Academic transcript.pdf",
        size: 248000,
        uploadedAt: "2026-11-20T09:00:00.000Z",
      },
    ],
  });

  function updateProfile(updatedProfile) {
    setProfile(updatedProfile);
  }

  function addBookmark(opportunityId) {
    const opportunity = opportunities.find((item) => item.id === opportunityId);
    if (!opportunity) {
      return { ok: false, message: "This opportunity is unavailable." };
    }
    if (opportunity.archived) {
      return { ok: false, message: "Archived opportunities cannot be bookmarked." };
    }
    if (bookmarks.some((bookmark) => bookmark.id === opportunityId)) {
      return { ok: false, message: "This opportunity is already bookmarked." };
    }

    setBookmarks((currentBookmarks) => [...currentBookmarks, opportunity]);
    return { ok: true, message: `${opportunity.title} added to bookmarks.` };
  }

  function removeBookmark(opportunityId) {
    setBookmarks((currentBookmarks) =>
      currentBookmarks.filter((bookmark) => bookmark.id !== opportunityId),
    );
  }

  function startApplication(opportunityId) {
    const opportunity = opportunities.find((item) => item.id === opportunityId);
    if (!opportunity) {
      return { ok: false, message: "This opportunity is unavailable." };
    }
    if (opportunity.archived) {
      return { ok: false, message: "Archived opportunities cannot receive applications." };
    }

    const existingApplication = applications.find(
      (application) => application.opportunityId === opportunityId,
    );
    if (existingApplication) {
      if (existingApplication.status === "draft") {
        return { ok: true, application: existingApplication };
      }
      return {
        ok: false,
        application: existingApplication,
        message: "You already have an application for this opportunity. Resubmission is not allowed.",
      };
    }

    const application = {
      id: createDemoId("draft"),
      opportunityId,
      status: "draft",
      createdAt: new Date().toISOString(),
      submittedAt: null,
      personalStatement: "",
    };
    setApplications((currentApplications) => [...currentApplications, application]);
    setDocuments((currentDocuments) => ({
      ...currentDocuments,
      [application.id]: [],
    }));
    return { ok: true, application };
  }

  function updateApplicationDraft(applicationId, personalStatement) {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status !== "draft") {
      return { ok: false, message: "Only draft applications can be edited." };
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId ? { ...item, personalStatement } : item,
      ),
    );
    return { ok: true, message: "Draft saved for this demo session." };
  }

  function submitApplication(applicationId, personalStatement) {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status !== "draft") {
      return { ok: false, message: "This application cannot be submitted again." };
    }
    if (studentAccount.isSuspended) {
      return { ok: false, message: "Suspended accounts cannot submit applications." };
    }

    const opportunity = opportunities.find(
      (item) => item.id === application.opportunityId,
    );
    if (!opportunity || opportunity.archived) {
      return { ok: false, message: "Archived or unavailable opportunities cannot receive applications." };
    }

    const anotherApplicationExists = applications.some(
      (item) =>
        item.id !== applicationId &&
        item.opportunityId === application.opportunityId,
    );
    if (anotherApplicationExists) {
      return { ok: false, message: "Only one application per opportunity is allowed." };
    }

    if (!personalStatement.trim()) {
      return { ok: false, message: "Add a personal statement before submitting." };
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId
          ? {
              ...item,
              personalStatement,
              status: "submitted",
              submittedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    return { ok: true };
  }

  function withdrawApplication(applicationId) {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status !== "submitted") {
      return {
        ok: false,
        message: "You can withdraw only an application with submitted status.",
      };
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId ? { ...item, status: "withdrawn" } : item,
      ),
    );
    return { ok: true, message: "Application withdrawn." };
  }

  function addDocument(applicationId, file) {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status !== "draft") {
      return { ok: false, message: "Documents can be changed only while an application is a draft." };
    }
    if (!file) {
      return { ok: false, message: "Choose a file to add." };
    }

    const document = {
      id: createDemoId("document"),
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
    setDocuments((currentDocuments) => ({
      ...currentDocuments,
      [applicationId]: [...(currentDocuments[applicationId] || []), document],
    }));
    return { ok: true, message: `${file.name} added for this demo session.` };
  }

  function removeDocument(applicationId, documentId) {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status !== "draft") {
      return { ok: false, message: "Documents can be changed only while an application is a draft." };
    }

    setDocuments((currentDocuments) => ({
      ...currentDocuments,
      [applicationId]: (currentDocuments[applicationId] || []).filter(
        (document) => document.id !== documentId,
      ),
    }));
    return { ok: true, message: "Document removed." };
  }

  const value = {
    profile,
    updateProfile,
    bookmarks,
    addBookmark,
    removeBookmark,
    opportunities,
    applications,
    startApplication,
    updateApplicationDraft,
    submitApplication,
    withdrawApplication,
    documents,
    addDocument,
    removeDocument,
  };

  return (
    <StudentDemoContext.Provider value={value}>
      {children}
    </StudentDemoContext.Provider>
  );
}
