const REVIEW_STATUSES = new Set(['pending', 'submitted', 'draft', 'ngo_verified']);
const ACCEPTED_STATUSES = new Set(['active', 'platform_verified']);
const REJECTED_STATUSES = new Set(['rejected', 'suspended']);

export const requestRawStatus = (row) => row?.raw_status || row?.rawStatus || '';

export const isReviewRequest = (row) => REVIEW_STATUSES.has(requestRawStatus(row));

export const isAcceptedRequest = (row) => ACCEPTED_STATUSES.has(requestRawStatus(row));

export const isRejectedRequest = (row) => REJECTED_STATUSES.has(requestRawStatus(row));

export const visibleDashboardRequests = (rows) =>
  rows.filter((row) => !isRejectedRequest(row));

export const requestActionVisibility = (row) => ({
  showDecisionActions: isReviewRequest(row),
  showManagementActions: isAcceptedRequest(row),
  showReconsiderActions: isRejectedRequest(row),
});
