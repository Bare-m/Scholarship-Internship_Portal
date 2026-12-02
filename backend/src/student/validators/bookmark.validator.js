import {
  assertNoUnexpectedKeys,
  requireEmptyQuery,
  requireObjectBody,
  requireUuidParam,
  validateReadRequest,
} from "./common.validator.js";
import { badRequest } from "../errors.js";

export function validateListBookmarks(request, _response, next) {
  try {
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateAddBookmark(request, _response, next) {
  try {
    requireEmptyQuery(request);
    const body = requireObjectBody(request);
    assertNoUnexpectedKeys(body, ["opportunityId"], "Request body");
    if (typeof body.opportunityId !== "string") {
      throw badRequest("opportunityId must be a UUID.");
    }
    request.validatedOpportunityId = body.opportunityId;
    requireUuidParam({ params: { opportunityId: body.opportunityId } }, "opportunityId");
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateRemoveBookmark(request, _response, next) {
  try {
    requireUuidParam(request, "opportunityId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}
