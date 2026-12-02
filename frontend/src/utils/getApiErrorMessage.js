import axios from "axios";

function getApiErrorMessage(error, fallbackMessage = "Unable to complete the request.") {
  if (axios.isAxiosError(error)) {
    const responseMessage = error.response?.data?.message;

    if (typeof responseMessage === "string" && responseMessage.trim()) {
      return responseMessage;
    }

    if (error.request && !error.response) {
      return "Unable to reach the server. Check your connection and try again.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
}

export default getApiErrorMessage;
