// Shared CRM external-tracking helper for advertise forms.
// Posts form submissions to the Heapspark CRM so they appear
// under External Forms / External Tracking events in workflows.
//
// Uses the connected form-tracking integration IDs (trackingId / locationId / projectId)
// so every form submission is attributed to the same project in the CRM.

const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const PROJECT_ID = "1794246272879492560";
const ENDPOINT = "https://backend.leadconnectorhq.com/external-tracking/events";

export interface CrmField {
  key: string;
  label: string;
  value: string | number | undefined | null;
}

/**
 * Reuse the published site's analytics session (set by /__vibe/analytics.js) so the
 * submission joins the visit's page views; fall back to a fresh id when it is absent
 * or unreadable (document.cookie throws in a sandboxed iframe).
 */
function getTrackingSessionId(): string {
  try {
    const sid = document.cookie.match(
      /(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/,
    )?.[1];
    if (sid) return sid;
  } catch {}
  return crypto.randomUUID();
}

/**
 * Submit a form to the CRM as an external form submission event.
 * @param formId   The form name shown in the CRM (e.g. "Main ad spot")
 * @param fields   Array of { key, label, value } pairs to send
 */
export async function submitCrmForm(formId: string, fields: CrmField[]) {
  const formData: Record<string, unknown> = {};
  const formLabels: Record<string, string> = {};

  for (const f of fields) {
    if (f.value === undefined || f.value === null || f.value === "") continue;
    formData[f.key] = f.value;
    formLabels[f.key] = f.label;
  }

  const payload = {
    type: "external_form_submission",
    timestamp: Date.now(),
    formId,
    formData,
    formLabels,
    url: window.location.href,
    title: document.title,
    path: window.location.pathname,
    userAgent: navigator.userAgent,
    trackingId: TRACKING_ID,
    locationId: LOCATION_ID,
    projectId: PROJECT_ID,
    sessionId: getTrackingSessionId(),
    properties: {
      deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent)
        ? "mobile"
        : "desktop",
      source: "ai_studio",
      projectId: PROJECT_ID,
      formName: formId,
    },
  };

  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        version: "2021-07-28",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Swallow network errors — UI still shows success toast.
  }
}
