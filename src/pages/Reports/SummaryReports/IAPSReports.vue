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
const { danger, success } = useNotify();
const company = SessionStorage.getItem("company");
const authStore = useAuthStore();
const isLoading = ref(false);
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
const optionReportsProps = reactive({
  label: "Report Type",
  options: optionReports,
  optionClone: optionReports,
  optionLabel: "type",
  optionValue: "val",
  key: "rpType",
  model: iapsData,
});

const handleBranchOnChange = (data) => {
  iapsData.brcode = data.branch_code;
};
const handleOptionOnChange = (data) => {
  iapsData.rpType = data.val;
};
const getData = async () => {
  const response = await authStore.getBranchesForCompany(company);

  optionBranchProps.options = optionBranchProps.optionClone = response;
  optionBranchProps.options = optionBranchProps.optionClone = response;
  optionReportsProps.options = optionReportsProps.optionClone = iaps_reports;

  isLoading.value = false;
  return;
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
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }
      isLoading.value = true;
      switch (action) {
        case "extraction":
          view();
          break;
        case "print":
          handleGeneratePrint();
          break;
        case "csv":
          handleExcelDownload();
          break;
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
    isLoading.value = false;
  } catch (error) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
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
const handleGeneratePrint = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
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
    if (iapsData.rpType == "SA") {
      await printAdvances1();
      await printAdvances2();
    }
  } catch (error) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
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
    danger(`${error.response.data.message}`);
  }
};
const printAdvances1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "advance1",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "advance1", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(`${error.response.data.message}`);
  }
};
const printAdvances2 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "advance2",
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "advance2", "width=1250,height=500,top=100,left=150");
    }
  } catch (error) {
    danger(`${error.response.data.message}`);
  }
};
function rowsFromColumns(columns, rows) {
  return rows.map((row) => {
    const obj = {};

    columns.forEach((col) => {
      obj[col.label] =
        typeof col.field === "function" ? col.field(row) : row[col.field];
    });

    return obj;
  });
}
const handleExcelDownload = async () => {
  const { dateFrom, dateTo, brcode, rpType } = iapsData;

  const wb = XLSX.utils.book_new();

  const getReportData = (reportType) =>
    getReport({
      dateFrom,
      dateTo,
      brcode,
      rpType: reportType,
    });

  const addSheet = async ({
    reportType,
    sheetName,
    columns,
    summary = false,
    onlyIfSuccess = false,
  }) => {
    const response = await getReportData(reportType);

    if (onlyIfSuccess && !response.success) return;

    const data = rowsFromColumns(
      columns,
      summary ? response.Summary : response.Rows
    );

    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  };

  try {
    // Main sheet
    const response = await getReportData(rpType);

    if (!response.success) {
      danger(response.message);
      return;
    }

    setColumns();

    const mainData = rowsFromColumns(iapsData.columns, response.Rows);
    const mainSheet = XLSX.utils.json_to_sheet(mainData);

    XLSX.utils.book_append_sheet(wb, mainSheet, rpType);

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
          onlyIfSuccess: true,
        },
        {
          reportType: "CRB3",
          sheetName: "CRB3",
          columns: cdr3Cols,
          onlyIfSuccess: true,
        },
        {
          reportType: "CRB4",
          sheetName: "CRB4",
          columns: cdr4Cols,
          onlyIfSuccess: true,
        },
      ],

      SA: [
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
    const reportCache = {};

    for (const sheet of sheets) {
      if (!reportCache[sheet.reportType]) {
        reportCache[sheet.reportType] = getReportData(sheet.reportType);
      }

      const reportResponse = await reportCache[sheet.reportType];

      if (sheet.onlyIfSuccess && !reportResponse.success) {
        continue;
      }

      const data = rowsFromColumns(
        sheet.columns,
        sheet.summary ? reportResponse.Summary : reportResponse.Rows
      );

      const ws = XLSX.utils.json_to_sheet(data);

      XLSX.utils.book_append_sheet(wb, ws, sheet.sheetName);
    }

    XLSX.writeFile(wb, `${rpType}.xlsx`);
  } catch (error) {
    console.error("Excel export failed:", error);
    danger("Failed to generate Excel report.");
  } finally {
    isLoading.value = false;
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
            :loading="isLoading"
          />
          <BaseSelectFilter
            design="col-xs-12 col-md-3 q-px-sm"
            :optionProps="optionReportsProps"
            icon="article"
            :action="handleOptionOnChange"
            :single="false"
            :required="false"
            :loading="isLoading"
          />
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
