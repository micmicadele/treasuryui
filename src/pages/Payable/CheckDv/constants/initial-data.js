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
