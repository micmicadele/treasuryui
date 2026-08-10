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
    label: "Status",
    field: "posted",
    align: /** @type {"left"} */ ("left"),
    sortable: true,
    format: (value, row) => {
      if (Number(row.cancelled) === 1) {
        return "Cancelled";
      }

      if (Number(row.posted) === 1) {
        return "Posted";
      }

      if (Number(row.temporaryjv) !== 1) {
        return "Posted by HO";
      }

      return "Pending";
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
