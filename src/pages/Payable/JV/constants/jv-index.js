import { format } from "quasar";
import { formatNumber } from "src/hooks/useDataManipulation";

const isStatusOne = (value) => Number(value) === 1;
const isStatusZero = (value) => Number(value) === 0;
const isPostedByHoJv = (row) =>
  isStatusZero(row.posted) &&
  isStatusZero(row.cancelled) &&
  isStatusZero(row.temporaryjv);
const isPendingJv = (row) =>
  isStatusZero(row.posted) &&
  isStatusZero(row.cancelled) &&
  isStatusOne(row.temporaryjv);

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
    label: "Status",
    field: "posted",
    align: /** @type {"left"} */ ("left"),
    sortable: true,
    format: (value, row) => {
      if (isStatusOne(row.cancelled)) {
        return "Cancelled";
      }

      if (isStatusOne(row.posted)) {
        return "Posted";
      }

      if (isPostedByHoJv(row)) {
        return "Posted by HO";
      }

      if (isPendingJv(row)) {
        return "Pending";
      }

      return "";
    },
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
