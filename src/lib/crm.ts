// Shared CRM external-tracking helper for advertise forms.
// Posts form submissions to the Heapspark CRM so they appear
// under External Forms / External Tracking events in workflows.

const TRACKING_ID = "tk_8c8f9505b2944319a89470a405aa6881";
const LOCATION_ID = "VuHTGB1ozodtAaoz3WwF";
const ENDPOINT = "https://backend.leadconnectorhq.com/external-tracking/events";

export interface CrmField {
  key: string;
  label: string;
  value: string | number | undefined | null;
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
    sessionId: crypto.randomUUID(),
    properties: {
      deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent)
        ? "mobile"
        : "desktop",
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
