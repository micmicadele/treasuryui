export const action_buttons = [
  { label: "Print", icon: "print" },
  { label: "Release", icon: "article" },
];

const signatories_arr = [
  "BVR",
  "NBR",
  "TACC",
  "MCT",
  "AUDIT",
  "ADMIN",
  "ACCTG",
  "TREASURY",
  "HRMD",
  "BRANCH - WITH FINDINGS",
  "AUDIT - WITH FINDINGS",
  "CANCELLED",
  "CANCELLED WITH JV",
  "ACCTG WITH AUDIT ACTION SLIP",
  "BRANCH FOR COMPLIANCE",
];

const status_arr = ["pending", "released", "cleared", "cancelled"];

export const signatories = signatories_arr.map((signatory) => {
  return { Signatory: signatory };
});

export const status = status_arr.map((stat, index) => {
  return { status: stat.toLocaleUpperCase(), val: index };
});

export const form_requirements = [
  { key: "brcode", label: "Branch", type: "text", message: "" },
  { key: "bank", label: "Bank", type: "text", message: "" },
  { key: "checkdate", label: "Check date", type: "text", message: "" },
  { key: "dvchck", label: "List of check and dv", type: "array", message: "" },
];

export const check_printing = [
  { key: "Amount", label: "Amount", type: "number", icon: "tag" },
  { key: "CheckDate", label: "Date", type: "date", icon: "" },
  { key: "Reference", label: "Reference", type: "text", icon: "tag" },
]