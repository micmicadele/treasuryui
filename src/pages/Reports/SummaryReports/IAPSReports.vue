<script setup>
import PageContainer from "src/components/PageContainer.vue";
import CardContainer from "src/components/CardContainer.vue";
import BaseSelectFilter from "src/components/Base/BaseSelectFilter.vue";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import PageWrapper from "src/components/PageWrapper.vue";
import * as XLSX from "xlsx";
import useIapsReportStore from "src/stores/iaps-reports-store/iaps-reports";
import {
  pcvCols,
  rrfCols,
  vrbCols,
  cdrCols,
  scdCols,
  OCCols,
  SACols,
  dcrCols,
  jvmCols,
  dvmCols,
  drsimCols,
  cfrCols,
  cfrSumm,
  rfvsumCols,
  rfvCrbCols,
  vrb1Cols,
  jvrb1Cols,
  cdr2Cols,
  cdr3Cols,
  cdr4Cols,
  advances1Cols,
  advances2Cols,
  saSummCols,
} from "./constants/iapsColumns";
import { useNotify } from "src/hooks/useNotify";
import { iaps_reports } from "./constants/options";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
const { danger, success, pageLoading } = useNotify();
const company = SessionStorage.getItem("company");
const authStore = useAuthStore();

const form = ref("extract");
const filter = ref("");
const iapsData = reactive({
  branch_code: "",
  dateFrom: "",
  dateTo: "",
  brcode: "",
  rpType: "",
  columns: [],
  row_datas: [],
});
const $q = useQuasar();
const { getReport, printReport } = useIapsReportStore();
const reportErrorMessage = async (error, fallback = "Unable to generate the report.") => {
  let data = error?.response?.data;
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()); } catch { data = null; }
  } else if (typeof data === "string") {
    try { data = JSON.parse(data); } catch { data = null; }
  }
  const message = [data?.message, error?.message].find((value) =>
    typeof value === "string" && value.trim() && !["undefined", "null"].includes(value.trim()));
  return message || fallback;
};
const optionBranch = ref([]);
const optionReports = ref([]);

const optionBranchProps = reactive({
  label: "Branch",
  options: optionBranch,
  optionClone: optionBranch,
  optionLabel: "branch_location",
  optionValue: "branch_code",
  key: "branch_code",
  model: iapsData,
});
const filterReports = (value, update) => {
  update(() => {
    const search = value.trim().toLowerCase();
    optionReports.value = iaps_reports.filter((report) =>
      report.type.toLowerCase().includes(search) || report.val.toLowerCase().includes(search));
  });
};

const handleBranchOnChange = (data) => {
  iapsData.brcode = data.branch_code;
};
const getData = async () => {
  const response = await authStore.getBranchesForCompany(company);

  optionBranchProps.options = optionBranchProps.optionClone = response;
  optionReports.value = iaps_reports;
};
const validate = () => {
  let status = false;

  if (!iapsData.branch_code && !iapsData.dateFrom && !iapsData.dateTo) {
    danger("Please complete all fields.");
    status = true;
  }

  return status;
};
const confirmAction = (action) => {
  let msg = "";

  switch (action) {
    case "extraction":
      msg = "extract " + iapsData.rpType + " ? ";
      break;
    case "print":
      msg = "print " + iapsData.rpType + " ? ";
      break;
    case "csv":
      msg = "download csv file of " + iapsData.rpType + "? ";
  }
  $q.dialog({
    title: "Confirm",
    message: `Would you like to ${msg}`,
    persistent: true,
    ok: {
      label: "Yes",
      color: "primary",
    },
    cancel: {
      label: "No",
      color: "negative",
    },
  })
    .onOk(async () => {
      if (validate()) {
        return;
      }
      pageLoading(true);
      try {
        switch (action) {
          case "extraction":
            await view();
            break;
          case "print":
            await handleGeneratePrint();
            break;
          case "csv":
            await handleExcelDownload();
            break;
        }
      } catch (error) {
        danger(await reportErrorMessage(error, "Unable to complete the report."));
      } finally {
        pageLoading(false);
      }
    })
    .onCancel(() => {
      console.log("cancelled");
    });
};
const view = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: iapsData.rpType,
    };
    iapsData.row_datas = [];
    iapsData.columns = [];
    const response = await getReport(formData);

    iapsData.row_datas = response.Rows;
    setColumns();
    success(response?.message);
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const setColumns = () => {
  // console.log(pcvCols);
  switch (iapsData.rpType) {
    case "PCV":
      iapsData.columns = pcvCols;
      break;
    case "RFRB":
      iapsData.columns = rrfCols;
      break;
    case "VRB":
      iapsData.columns = vrbCols;
      break;
    case "JVRB":
      iapsData.columns = vrbCols;
      break;
    case "CRB":
      iapsData.columns = cdrCols;
      break;
    case "SCD":
      iapsData.columns = scdCols;
      break;
    case "OC":
      iapsData.columns = OCCols;
      break;
    case "SA":
      iapsData.columns = SACols;
      break;
    case "DCR":
      iapsData.columns = dcrCols;
      break;
    case "JVM":
      iapsData.columns = jvmCols;
      break;
    case "DVM":
      iapsData.columns = dvmCols;
      break;
    case "DRSI":
      iapsData.columns = drsimCols;
      break;
    case "CFR":
      iapsData.columns = cfrCols;
      break;
  }
};
const printAdvances = async () => {
  const filters = {
    dateFrom: iapsData.dateFrom,
    dateTo: iapsData.dateTo,
    brcode: iapsData.brcode,
  };
  // Open each report window during the click, before waiting for the PDFs.
  const reports = [
    { type: "SA", label: "Disbursement Voucher" },
    { type: "advance1", label: "Journal Voucher" },
    { type: "advance2", label: "Cash Receipts Journal" },
  ].map((report) => {
    const popup = window.open("", report.type, "width=1250,height=500,top=100,left=150");
    if (popup) {
      try {
        popup.document.title = `Schedule of Advances - ${report.label}`;
        popup.document.body.textContent = "Please wait while your report is being prepared. This may take a few moments.";
      } catch { /* An existing PDF window can still be navigated below. */ }
    } else {
      danger(`Please allow popups to open the ${report.label} report.`);
    }
    return { ...report, popup };
  });
  await Promise.all(reports.map(async ({ type, label, popup }) => {
    if (!popup) return;
    try {
      const response = await printReport({ ...filters, rpType: type });
      if (response.status !== 200) throw new Error("Report generation failed.");
      if (popup.closed) return;
      const blob = new Blob([response.data], { type: "application/pdf" });
      popup.location.href = window.URL.createObjectURL(blob);
    } catch (error) {
      const message = await reportErrorMessage(error, "Unable to generate this report. Please print again to retry.");
      danger(`${label}: ${message}`);
      if (!popup.closed) {
        try { popup.document.body.textContent = message; } catch { /* The notification above remains visible. */ }
      }
    }
  }));
};
const handleGeneratePrint = async () => {
  if (iapsData.rpType === "SA") {
    await printAdvances();
    return;
  }
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      origbrcode: authStore.getSessionStorage()?.brcode?.trim(),
      rpType: iapsData.rpType,
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(
        url,
        iapsData.rpType,
        "width=1250,height=500,top=100,left=150"
      );
    }
    if (iapsData.rpType == "RFRB") {
      await printRFVSum();
      await printCRB();
    }
    if (iapsData.rpType == "VRB") {
      await printVRB1();
    }
    if (iapsData.rpType == "JVRB") {
      await printJVRB1();
    }
    if (iapsData.rpType == "CRB") {
      await printCRB2();
      await printCRB3();
      await printCRB4();
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printRFVSum = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "RFVSum",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "RFVSum", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printCRB = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "RFVCRB",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "CRB", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printVRB1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "VRB1",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "VRB1", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printJVRB1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "JVRB1",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "JVRB1", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printCRB2 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB2",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "CRB2", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printCRB3 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB3",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "CRB3", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
const printCRB4 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB4",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "CRB4", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(await reportErrorMessage(error));
  }
};
function rowsFromColumns(columns, rows) {
  const records = Array.isArray(rows) ? rows : Object.values(rows || {});
  return records.map((row) => {
    const obj = {};

    columns.forEach((col) => {
      obj[col.label] =
        typeof col.field === "function" ? col.field(row) : row[col.field];
      if (typeof obj[col.label] === "string") {
        obj[col.label] = obj[col.label].replace(/<br\s*\/?>(\r?\n)?/gi, "\n");
      }
    });

    return obj;
  });
}
const handleExcelDownload = async () => {
  const { dateFrom, dateTo, brcode, rpType } = iapsData;

  const wb = XLSX.utils.book_new();

  const getReportData = async (reportType) => {
    try {
      const response = await getReport({ dateFrom, dateTo, brcode, rpType: reportType,
        origbrcode: authStore.getSessionStorage()?.brcode?.trim() });
      if (response.success === false && !/no (record|data)/i.test(response.message || "")) {
        throw new Error(response.message || `Unable to export ${reportType}.`);
      }
      if (response.Rows == null && response.success !== false) {
        throw new Error(`Missing rows in ${reportType} export.`);
      }
      return response;
    } catch (error) {
      const data = error.response?.data;
      if (error.response?.status === 400 && /no (record|data)/i.test(data?.message || "")) {
        return { Rows: [], Summary: [], success: false };
      }
      throw error;
    }
  };
  const appendSheet = (name, columns, rows) => {
    const data = rowsFromColumns(columns, rows);
    const ws = XLSX.utils.json_to_sheet(data, { header: columns.map((column) => column.label) });
    ws["!cols"] = columns.map((column) => ({ wch: Math.min(50, Math.max(16, column.label.length + 2)) }));
    XLSX.utils.book_append_sheet(wb, ws, name);
    return data.length;
  };

  try {
    // Main sheet
    const response = await getReportData(rpType);

    setColumns();
    const mainColumns = [...iapsData.columns];
    let rowCount = appendSheet(rpType, mainColumns, response.Rows);

    // Additional sheets
    const reportSheets = {
      RFRB: [
        {
          reportType: "RFVSum",
          sheetName: "RFVSum",
          columns: rfvsumCols,
        },
        {
          reportType: "RFVCRB",
          sheetName: "RFVCRB",
          columns: rfvCrbCols,
        },
      ],

      VRB: [
        {
          reportType: "VRB1",
          sheetName: "VRB1",
          columns: vrb1Cols,
        },
      ],

      JVRB: [
        {
          reportType: "JVRB1",
          sheetName: "JVRB1",
          columns: jvrb1Cols,
        },
      ],

      CRB: [
        {
          reportType: "CRB2",
          sheetName: "CRB2",
          columns: cdr2Cols,
        },
        {
          reportType: "CRB3",
          sheetName: "CRB3",
          columns: cdr3Cols,
        },
        {
          reportType: "CRB4",
          sheetName: "CRB4",
          columns: cdr4Cols,
        },
      ],

      SA: [
        { reportType: "SA", sheetName: "DV Summary", columns: saSummCols, summary: true },
        {
          reportType: "advances1",
          sheetName: "Advances1",
          columns: advances1Cols,
        },
        {
          reportType: "advances1",
          sheetName: "Summary1",
          columns: saSummCols,
          summary: true,
        },
        {
          reportType: "advances2",
          sheetName: "Advances2",
          columns: advances2Cols,
        },
        {
          reportType: "advances2",
          sheetName: "Summary2",
          columns: saSummCols,
          summary: true,
        },
      ],

      CFR: [
        {
          reportType: rpType,
          sheetName: "Summary1",
          columns: cfrSumm,
          summary: true,
        },
      ],
    };

    const sheets = reportSheets[rpType] || [];

    // Group requests so the same report isn't fetched twice
    const reportCache = { [rpType]: Promise.resolve(response) };
    for (const sheet of sheets) {
      if (!reportCache[sheet.reportType]) {
        reportCache[sheet.reportType] = getReportData(sheet.reportType);
      }
      const reportResponse = await reportCache[sheet.reportType];
      rowCount += appendSheet(sheet.sheetName, sheet.columns,
        sheet.summary ? reportResponse.Summary : reportResponse.Rows);
    }
    if (!rowCount) {
      danger("No data found for the selected branch and period.");
      return;
    }
    const reportName = iaps_reports.find((report) => report.val === rpType)?.type || rpType;
    const branch = optionBranchProps.optionClone.find((item) =>
      String(item.branch_code).trim() === String(brcode).trim());
    const cleanName = (value) => String(value).trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-").replace(/[_\s]+/g, " ").replace(/[. ]+$/g, "");
    const filename = `${cleanName(reportName)}_${cleanName(branch?.branch_location || brcode)}_${cleanName(dateFrom)}-to-${cleanName(dateTo)}.xlsx`;
    XLSX.writeFile(wb, filename);
  } catch (error) {
    console.error("Excel export failed:", error);
    danger(await reportErrorMessage(error, "Failed to generate Excel report."));
  }
};

onMounted(async () => {
  await getData();
  // rows.value = sampleData;
});
watch(
  () => iapsData.dateFrom,
  (newDate) => {
    if (!newDate) return;

    const selectedDate = new Date(newDate);
    const lastDay = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0
    );

    const yyyy = lastDay.getFullYear();
    const mm = String(lastDay.getMonth() + 1).padStart(2, "0");
    const dd = String(lastDay.getDate()).padStart(2, "0");

    iapsData.dateTo = `${yyyy}-${mm}-${dd}`;
  }
);
</script>
<template>
  <PageWrapper>
    <PageContainer title="IAPS Reports">
      <CardContainer>
        <div class="row">
          <BaseSelectFilter
            design="col-xs-12 col-md-3 q-px-sm"
            :optionProps="optionBranchProps"
            icon="location_on"
            :action="handleBranchOnChange"
            :single="false"
            :required="false"
          />
          <q-select
            v-model="iapsData.rpType"
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            label="Report Type"
            :options="optionReports"
            option-label="type"
            option-value="val"
            emit-value
            map-options
            use-input
            fill-input
            hide-selected
            input-class="ellipsis"
            :title="iaps_reports.find((report) => report.val === iapsData.rpType)?.type || ''"
            input-debounce="0"
            @filter="filterReports"
          >
            <template #no-option>
              <q-item><q-item-section class="text-grey">No results</q-item-section></q-item>
            </template>
          </q-select>
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            readonly
            use-input
            fill-input
            v-model="iapsData.dateFrom"
            label="Date From"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="iapsData.dateFrom" minimal mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            readonly
            use-input
            fill-input
            v-model="iapsData.dateTo"
            label="Date To"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="iapsData.dateTo" minimal mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
        <div align="right">
          <q-btn
            class="q-ma-md"
            push
            label="Print"
            color="primary"
            icon="print"
            @click="confirmAction('print')"
          >
          </q-btn>
          <q-btn
            class="q-ma-md"
            push
            label="Generate Excel"
            color="primary"
            icon="analytics"
            @click="confirmAction('csv')"
          >
          </q-btn>
        </div>
      </CardContainer>
    </PageContainer>
  </PageWrapper>
</template>
