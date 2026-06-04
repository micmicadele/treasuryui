import { format } from "quasar";
import { formatNumber } from "src/hooks/useDataManipulation";

export const jv_dashboardcolumns = [
  {
    name: "jvnumber",
    required: true,
    label: "JV #",
    field: "jvnumber",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: false,
  },
  {
    name: "brloc",
    required: true,
    label: "Branch",
    align: /** @type {"left"} */ ("left"),
    field: "branchLocation",
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "jvdate",
    required: true,
    label: "JV Date",
    field: "jvdate",
    sortable: true,
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val ? val.split(" ")[0] : ""),
  },
  {
    name: "particulars",
    required: true,
    label: "Particulars",
    field: "particulars",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: true,
  },
  {
    name: "posted",
    required: true,
    label: "Posted",
    field: "posted",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == 1 ? "POSTED" : "PENDING"),
    align: "left",
    sortable: true,
  },
  {
    name: "action",
    label: "Actions",
    field: "action",
    align: /** @type {"left"} */ ("left"),
    format: (val) => (val == null ? "" : val),
    sortable: false,
  },
];

export const entryOtherDetails = [
  {
    name: "accountcode",
    label: "Account Code",
    field: "acctcode",
    align: "left",
  },
  {
    name: "accountname",
    label: "Account Name",
    field: "acctname",
    align: "left",
  },
  {
    name: "taxPayer",
    label: "Supplier",
    field: "taxPayer",
    align: "left",
  },
  {
    name: "purchaseType",
    label: "Purchase Type",
    field: "purchaseType",
    align: "left",
  },
  {
    name: "atcCode",
    label: "ATC Code",
    field: "atcCode",
    align: "right",
  },
  {
    name: "gross",
    label: "Gross",
    field: "gross",
    align: "right",
  },
  {
    name: "debit",
    label: "Debit",
    field: "debit",
    align: "right",
  },
  {
    name: "credit",
    label: "Credit",
    field: "credit",
    align: "right",
  },
  {
    name: "action",
    label: "Action",
    field: "action",
    align: "center",
  },
];
export const entryJvGpc = [
  {
    name: "accountcode",
    label: "Account Code",
    field: "acctcode",
    align: "left",
  },
  {
    name: "accountname",
    label: "Account Name",
    field: "acctname",
    align: "left",
  },
  {
    name: "debit",
    label: "Debit",
    field: "debit",
    align: "right",
  },
  {
    name: "credit",
    label: "Credit",
    field: "credit",
    align: "right",
  },
  {
    name: "contractNo",
    label: "Contract No.",
    field: "contractnumber",
    align: "right",
  },
  {
    name: "contractYear",
    label: "Contract Year",
    field: "contractyear",
    align: "right",
  },
  {
    name: "plantype",
    label: "Plan Type",
    field: "plantype",
    align: "right",
  },
  {
    name: "areaid",
    label: "Area",
    field: "areaid",
    align: "right",
  },
  {
    name: "action",
    label: "Action",
    field: "action",
    align: "center",
  },
];
