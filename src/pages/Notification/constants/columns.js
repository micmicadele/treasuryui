import { ParseCurrency } from "src/hooks/useDataManipulation";
import { makeDateLong } from "src/hooks/useDateFormat";

const format = { ParseCurrency };

export const depositColumns = [
  {
    name: "No",
    required: true,
    label: "No",
    align: "left",
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "BrLoc",
    required: true,
    label: "Company",
    align: "left",
    field: "BrLoc",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "bankname",
    required: true,
    label: "Account Name",
    align: "left",
    field: "bankname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "acctcode",
    required: true,
    label: "Account Code",
    align: "left",
    field: "acctcode",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "amount",
    required: true,
    label: "Amount",
    align: "left",
    field: "amount",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "collectiondate",
    required: true,
    label: "Collection Date",
    align: "left",
    field: "collectiondate",
    format: (val) => `${makeDateLong(val) ?? ""}`,
    sortable: true,
  },

  {
    name: "depositdate",
    required: true,
    label: "Deposit Date",
    align: "left",
    field: "depositdate",
    format: (val) => `${makeDateLong(val) ?? ""}`,
    sortable: true,
  },
  {
    name: "remarks",
    required: true,
    label: "Remarks",
    align: "left",
    field: "remarks",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "requested_by",
    required: true,
    label: "Requested By",
    align: "left",
    field: "requested_by",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "uid",
  },
];

export const filesColumns = [
  {
    name: "No",
    required: true,
    label: "No",
    align: "left",
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "file_name",
    required: true,
    label: "File Name",
    align: "left",
    field: "file_name",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
