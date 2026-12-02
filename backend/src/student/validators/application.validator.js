import {
  assertNoUnexpectedKeys,
  requireEmptyQuery,
  requireObjectBody,
  requireString,
  requireUuidParam,
  validateReadRequest,
} from "./common.validator.js";
import { badRequest } from "../errors.js";

export function validateSubmitApplication(request, _response, next) {
  try {
    requireEmptyQuery(request);
    const body = requireObjectBody(request);
    assertNoUnexpectedKeys(
      body,
      ["opportunityId", "personalStatement"],
      "Request body",
    );
    if (
      typeof body.opportunityId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        body.opportunityId,
      )
    ) {
      throw badRequest("opportunityId must be a valid UUID.");
    }
    request.validatedApplication = {
      opportunityId: body.opportunityId,
      personalStatement: requireString(
        body.personalStatement,
        "personalStatement",
        { maxLength: 16000 },
      ),
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateListApplications(request, _response, next) {
  try {
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateGetApplication(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateWithdrawApplication(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}
