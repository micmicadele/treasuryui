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
    format: (row) => {
      if (row.cancelled == 1) {
        return "CANCELLED";
      }

      return row.posted == 1 ? "POSTED" : "PENDING";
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
