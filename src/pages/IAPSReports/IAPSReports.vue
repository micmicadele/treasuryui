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
  const formData = {
    dateFrom: iapsData.dateFrom,
    dateTo: iapsData.dateTo,
    brcode: iapsData.brcode,
    rpType: iapsData.rpType,
  };
  iapsData.columns = [];
  const response = await getReport(formData);
  const wb = XLSX.utils.book_new();
  if (response.success == true) {
    setColumns();
    // Sheet 1
    const sheet1Data = rowsFromColumns(iapsData.columns, response.Rows);
    const ws1 = XLSX.utils.json_to_sheet(sheet1Data);
    XLSX.utils.book_append_sheet(wb, ws1, iapsData.rpType);
  } else {
    danger(`${response.message}`);
    isLoading.value = false;
  }

  // Sheet 1
  if (iapsData.rpType == "RFRB") {
    const rfvSumData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "RFVSum",
    };
    iapsData.columns = [];
    // Sheet 2
    const rfvRes = await getReport(rfvSumData);
    const sheet2Data = rowsFromColumns(rfvsumCols, rfvRes.Rows);
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);

    XLSX.utils.book_append_sheet(wb, ws2, "RFVSum");
    const rfvcrbData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "RFVCRB",
    };
    iapsData.columns = [];
    // Sheet 3
    const rfvcrbRes = await getReport(rfvcrbData);
    const sheet3Data = rowsFromColumns(rfvCrbCols, rfvcrbRes.Rows);
    const ws3 = XLSX.utils.json_to_sheet(sheet3Data);
    XLSX.utils.book_append_sheet(wb, ws3, "RFVCRB");
  }
  if (iapsData.rpType == "VRB") {
    const vrb1Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "VRB1",
    };
    const vrb1Res = await getReport(vrb1Data);
    const sheet2Data = rowsFromColumns(vrb1Cols, vrb1Res.Rows);
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
    XLSX.utils.book_append_sheet(wb, ws2, "VRB1");
  }
  if (iapsData.rpType == "JVRB") {
    const jvrb1Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "JVRB1",
    };
    const jvrb1Res = await getReport(jvrb1Data);
    const sheet2Data = rowsFromColumns(jvrb1Cols, jvrb1Res.Rows);
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
    XLSX.utils.book_append_sheet(wb, ws2, "JVRB1");
  }

  if (iapsData.rpType == "CRB") {
    const crb2Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB2",
    };
    const crb2Res = await getReport(crb2Data);

    if (crb2Res.success == true) {
      const sheet2Data = rowsFromColumns(cdr2Cols, crb2Res.Rows);
      const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
      XLSX.utils.book_append_sheet(wb, ws2, "CRB2");
    }

    const crb3Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB3",
    };
    const crb3Res = await getReport(crb3Data);

    if (crb3Res.success == true) {
      const sheet3Data = rowsFromColumns(cdr3Cols, crb3Res.Rows);
      const ws3 = XLSX.utils.json_to_sheet(sheet3Data);
      XLSX.utils.book_append_sheet(wb, ws3, "CRB3");
    }

    const crb4Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "CRB4",
    };
    const crb4Res = await getReport(crb4Data);
    if (crb4Res.success == true) {
      const sheet4Data = rowsFromColumns(cdr4Cols, crb4Res.Rows);
      const ws4 = XLSX.utils.json_to_sheet(sheet4Data);
      XLSX.utils.book_append_sheet(wb, ws4, "CRB4");
    }
  }
  if (iapsData.rpType == "SA") {
    const advances1Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "advances1",
    };
    const advances1Res = await getReport(advances1Data);
    const sheet2Data = rowsFromColumns(advances1Cols, advances1Res.Rows);
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
    XLSX.utils.book_append_sheet(wb, ws2, "Advances1");
    const summary1Data = rowsFromColumns(saSummCols, advances1Res.Summary);
    const ws3 = XLSX.utils.json_to_sheet(summary1Data);
    XLSX.utils.book_append_sheet(wb, ws3, "Summary1");

    const advances2Data = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: "advances2",
    };
    const advances2Res = await getReport(advances2Data);
    const sheet4Data = rowsFromColumns(advances2Cols, advances2Res.Rows);
    const ws4 = XLSX.utils.json_to_sheet(sheet4Data);
    XLSX.utils.book_append_sheet(wb, ws4, "Advances2");
    const summary2Data = rowsFromColumns(saSummCols, advances2Res.Summary);
    const ws5 = XLSX.utils.json_to_sheet(summary2Data);
    XLSX.utils.book_append_sheet(wb, ws5, "Summary2");
  }
  if (iapsData.rpType == "CFR") {
    const summaryData = rowsFromColumns(cfrSumm, response.Summary);
    const ws2 = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws2, "Summary1");
  }

  // Export
  XLSX.writeFile(wb, iapsData.rpType + ".xlsx");

  isLoading.value = false;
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
            class="q-ma-sm"
            push
            label="Print"
            color="primary"
            icon="print"
            @click="confirmAction('print')"
          >
          </q-btn>
          <q-btn
            class="q-ma-sm"
            push
            label="CSV"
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
