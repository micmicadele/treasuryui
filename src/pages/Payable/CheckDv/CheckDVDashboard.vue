<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import CheckPrinting from "./components/CheckPrinting.vue";
import PageContainer from "src/components/PageContainer.vue";
import TableAction from "./components/TableAction.vue";
import ReleaseDialog from "./components/ReleaseDialog.vue";
import { onMounted, reactive, ref, watchEffect } from "vue";
import { useCheckDVStore } from "src/stores/check-store/check-dv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useNotify } from "src/hooks/useNotify";
import { dashboard_column } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useInitialData } from "./composables/useInitilData";
import TableHeader from "./components/TableHeader.vue";
import * as XLSX from "xlsx";
import TransmitDialog from "./components/TransmitDialog.vue";
import { useQuasar } from "quasar";
import moment from "moment/moment";
import ExtractChecksDialog from "./components/ExtractChecksDialog.vue";

const { branch, dialog, rows, select, year, tablerow, checklist } =
  useInitialData();
const now = moment();

const $q = useQuasar();
const releaseDialog = reactive({ show: false });
const releaseData = ref([]);

const { getDashboard, getTransmital, getForRelease, extractChecks } =
  useCheckDVStore();
const { getBranches } = useLibraryStore();
const { pageLoading } = useNotify();
const { add_page } = redirect();

const handleClearTransit = () => (checklist.value = []);
const handleGetTransit = async () => (checklist.value = await getTransmital());

const handleCloseModal = (type) => {
  if (type == "release") releaseDialog.show = false;
  else if (type == "checkprint") dialog.show = false;
  else if (type == "extract") extractChecksDialog.show = false;
};

const handleForRelease = async () => {
  releaseData.value = await getForRelease();
  releaseDialog.show = true;
};

onMounted(async () => {
  pageLoading(true);
  const branches = await getBranches();
  branch.value.push({ BrCode: "1234", BrLoc: "All Branches" });
  branch.value.push(...branches);
  select.datefrom = moment().format("YYYY-MM-DD");
  select.dateto = moment().format("YYYY-MM-DD");
  rows.value = await getDashboard(select);
  tablerow.value = rows.value.filter((row) => row.CheckStatus == select.status);
  pageLoading(false);
});

watchEffect(async () => {
  if (
    select.datefrom &&
    select.dateto &&
    select.brcode &&
    typeof select.status == "number"
  ) {
    pageLoading(true);
    rows.value = await getDashboard(select);
    tablerow.value = rows.value.filter(
      (row) => row.CheckStatus == select.status
    );
    pageLoading(false);
  }
});

const extractCheckDetails = async () => {
  pageLoading(true);
  try {
    let formData = {
      ...extractChecksDialog.data,
    };

    const response = await extractChecks(formData);

    const { data } = response;

    // Make sure we actually have data
    if (!Array.isArray(data) || data.length === 0) {
      $q.notify({
        type: "negative",
        message: `${"No data to export"}`,
      });
      pageLoading(false);

      return;
    }

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Convert array of objects to worksheet
    const ws = XLSX.utils.json_to_sheet(data);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Checks");

    // Generate Excel file
    XLSX.writeFile(
      wb,
      `extracted-checks-${formData?.start_period}-${formData?.end_period}-${formData.type}.xlsx`
    );

    extractChecksDialog.show = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response?.data?.message || error || "Something went wrong!"
      }`,
    });
  }
  pageLoading(false);
};

const extractChecksDialog = reactive({
  show: false,
  action: extractCheckDetails,
  data: {
    start_period: now.clone().startOf("month").format("YYYY-MM-DD"),
    end_period: now.clone().endOf("month").format("YYYY-MM-DD"),
    checkstatus: "",
    type: "",
  },
});
</script>

<template>
  <PageContainer>
    <BaseTable :rows="tablerow" :columns="dashboard_column">
      <template #top>
        <q-btn-dropdown color="primary" icon="add" label="New">
          <q-list>
            <q-item clickable v-close-popup @click="add_page">
              <q-item-section avatar>
                <q-avatar
                  icon="assignment_add"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Check Creation</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
          <q-list>
            <q-item clickable v-close-popup @click="() => (dialog.show = true)">
              <q-item-section avatar>
                <q-avatar
                  icon="adf_scanner"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Check Printing</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-btn-group push class="q-mx-sm">
          <BaseButton
            push
            :flat="false"
            :dense="false"
            color="white"
            text-color="black"
            label="Transit DV"
            icon="directions"
            @click="handleGetTransit"
          />
          <BaseButton
            push
            :flat="false"
            :dense="false"
            color="white"
            text-color="black"
            label="For Release"
            icon="send"
            @click="handleForRelease"
          />
        </q-btn-group>

        <BaseButton
          push
          :flat="false"
          :dense="false"
          color="primary"
          text-color="white"
          label="Extract Checks"
          icon="download"
          @click="
            () => {
              extractChecksDialog.show = !extractChecksDialog.show;
            }
          "
        />
      </template>
      <template #filter>
        <BaseTableFilter>
          <TableHeader :formdata="select" :years="year" :branches="branch" />
        </BaseTableFilter>
      </template>
      <template #action="{ row }">
        <TableAction
          :row="row"
          :rows="rows"
          :tablerow="tablerow"
          :select="select"
        />
      </template>
    </BaseTable>
  </PageContainer>

  <TransmitDialog :row="checklist" @close="handleClearTransit" />
  <ReleaseDialog
    @close="handleCloseModal"
    :row="releaseData"
    :dialog="releaseDialog"
  />

  <CheckPrinting @close="handleCloseModal" :dialog="dialog" />

  <ExtractChecksDialog
    @close="handleCloseModal"
    :dialog="extractChecksDialog"
  />
</template>
