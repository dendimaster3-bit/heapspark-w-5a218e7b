// One-off test harness: fires a tracking event for every Heapspark form
// to confirm the form-tracking integration is live end-to-end.
// Safe to delete after the test run.

const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const PROJECT_ID = "1794246272879492560";
const ENDPOINT = "https://backend.leadconnectorhq.com/external-tracking/events";

const baseFields = {
  first_name: "Test",
  last_name: "Entry",
  email: "test@heapspark.com",
  phone: "+230 5895 7813",
};

const baseLabels = {
  first_name: "First Name",
  last_name: "Last Name",
  email: "Email",
  phone: "Phone",
};

const forms = [
  {
    formId: "List Your Business Form",
    formName: "List Your Business Form",
    path: "/for-businesses",
    title: "List Your Business",
    extra: { "business.business_name": "Test Business Ltd" },
    extraLabels: { "business.business_name": "Business Name" },
  },
  {
    formId: "referral-form",
    formName: "Referral Form",
    path: "/referral-program",
    title: "Referral Program",
    extra: { "referral.referral_code": "HS-TEST01" },
    extraLabels: { "referral.referral_code": "Your Referral Code" },
  },
  {
    formId: "Contact Form",
    formName: "Contact Form",
    path: "/contact",
    title: "Contact Us",
    extra: { "contact.contact_message": "Test entry — verifying tracking is live." },
    extraLabels: { "contact.contact_message": "Message" },
  },
  {
    formId: "business-review-form",
    formName: "Business Review - Test Cafe",
    path: "/business/test-cafe",
    title: "Test Cafe",
    extra: { "review.review_rating": 5, "review.review_text": "Test review entry." },
    extraLabels: { "review.review_rating": "Rating", "review.review_text": "Review" },
  },
  {
    formId: "Heapspark Offer form",
    formName: "Heapspark Offer Form",
    path: "/offer",
    title: "Heapspark Offer",
    extra: { "offer.offer_choice": "Test offer choice" },
    extraLabels: { "offer.offer_choice": "Offer Choice" },
  },
  {
    formId: "1-Page Website Form",
    formName: "1-Page Website Form",
    path: "/offer/smart-website",
    title: "Smart Website",
    extra: { "website.plan": "1-Page Website" },
    extraLabels: { "website.plan": "Plan" },
  },
  {
    formId: "5-Page Website Form",
    formName: "5-Page Website Form",
    path: "/offer/smart-website",
    title: "Smart Website",
    extra: { "website.plan": "5-Page Website" },
    extraLabels: { "website.plan": "Plan" },
  },
  {
    formId: "Founding Partner Form",
    formName: "Founding Partner Form",
    path: "/partner",
    title: "Founding Partner",
    extra: { "partner.company": "Test Partner Co" },
    extraLabels: { "partner.company": "Company" },
  },
  {
    formId: "Featured business",
    formName: "Featured business",
    path: "/advertise",
    title: "Advertise",
    extra: { "advertise.spot": "Featured Business" },
    extraLabels: { "advertise.spot": "Spot" },
  },
  {
    formId: "Premium category spot",
    formName: "Premium category spot",
    path: "/advertise",
    title: "Advertise",
    extra: { "advertise.spot": "Premium Category Spot" },
    extraLabels: { "advertise.spot": "Spot" },
  },
  {
    formId: "Main ad spot",
    formName: "Main ad spot",
    path: "/advertise",
    title: "Advertise",
    extra: { "advertise.spot": "Main Ad Spot" },
    extraLabels: { "advertise.spot": "Spot" },
  },
  {
    formId: "Audit business",
    formName: "Audit business",
    path: "/advertise",
    title: "Advertise",
    extra: { "advertise.spot": "Business Audit" },
    extraLabels: { "advertise.spot": "Spot" },
  },
];

let idx = 0;
const results = [];

const fire = async () => {
  if (idx >= forms.length) {
    console.log("\n=== Summary ===");
    for (const r of results) console.log(`${r.status}  ${r.formId}`);
    return;
  }
  const f = forms[idx];
  idx += 1;
  const payload = {
    type: "external_form_submission",
    timestamp: Date.now(),
    formId: f.formId,
    formData: { ...baseFields, ...f.extra },
    formLabels: { ...baseLabels, ...f.extraLabels },
    url: `https://heapspark.com${f.path}`,
    title: f.title,
    path: f.path,
    userAgent: "AI-Studio-Test/1.0",
    trackingId: TRACKING_ID,
    locationId: LOCATION_ID,
    projectId: PROJECT_ID,
    sessionId: `test-session-${String(idx).padStart(8, "0")}`,
    properties: {
      deviceType: "desktop",
      source: "ai_studio",
      projectId: PROJECT_ID,
      formName: f.formName,
    },
  };

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", version: "2021-07-28" },
      body: JSON.stringify(payload),
    });
    results.push({ formId: f.formId, status: `HTTP ${res.status}` });
    console.log(`HTTP ${res.status}  ${f.formId}`);
  } catch (e) {
    results.push({ formId: f.formId, status: `ERR ${e.message}` });
    console.log(`ERR  ${f.formId}  ${e.message}`);
  }
  fire();
};

fire();