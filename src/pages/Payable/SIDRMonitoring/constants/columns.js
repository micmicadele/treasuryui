import { makeDateReadableShort } from "src/hooks/useDateFormat";

// Show amounts with commas on the dashboard.
const formatAmount = (value) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));

export const sidrMonitoringColumns = [
  {
    name: "index",
    label: "No.",
    align: "left",
    field: "index",
    sortable: true,
  },
  {
    name: "entrydate",
    label: "Entry Date",
    align: "left",
    field: (row) => row.entrydate || row.transdate,
    format: (val) => (val ? makeDateReadableShort(val) : ""),
    sortable: true,
  },
  {
    name: "BrLoc",
    label: "Branch",
    align: "left",
    field: "BrLoc",
    sortable: true,
  },
  {
    name: "sidrdate",
    label: "SI/DR Date",
    align: "left",
    field: (row) => row.sidrdate || row.transdate,
    format: (val) => (val ? makeDateReadableShort(val) : ""),
    sortable: true,
  },
  {
    name: "referencenum",
    label: "Reference No.",
    align: "left",
    field: "referencenum",
    sortable: true,
  },
  {
    name: "referencedoc",
    label: "Reference Document",
    align: "left",
    field: "referencedoc",
    sortable: true,
  },
  {
    name: "supplier",
    label: "Supplier",
    align: "left",
    field: "supplier",
    sortable: true,
  },
  {
    name: "particulars",
    label: "Particulars",
    align: "left",
    field: "particulars",
    sortable: true,
  },
  {
    name: "amount",
    label: "Amount",
    align: "right",
    field: "amount",
    format: (val) =>
      val !== null && val !== undefined && val !== "" ? formatAmount(val) : "-",
    sortable: true,
  },
  {
    name: "jvnumber",
    label: "JV Number",
    align: "left",
    field: "jvnumber",
    sortable: true,
  },
  {
    name: "dvnumber",
    label: "DV Number",
    align: "left",
    field: "dvnumber",
    sortable: true,
  },
  {
    name: "action",
    label: "Action",
    align: "center",
    field: "action",
  },
];
