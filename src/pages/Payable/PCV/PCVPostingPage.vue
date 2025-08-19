<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingSpinner from "src/components/LoadingSpinner.vue";
import FSForm from "./FSForm.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import { ref, reactive, onMounted, watchEffect, watch, computed } from "vue";
import { useExtractionStore } from "src/stores/Extraction/extraction-store.js";
import { useNotify } from "src/hooks/notify";
import { APIUrl } from "src/boot/axios";
import {
  bsCols,
  tbCols,
  efdCols,
  excessCols,
  deferredSECols,
  dividendCols,
} from "./constants/fsColumns";
import { getMonthName, monthNames } from "src/hooks/dateTimeFormatter";
import { SessionStorage } from "quasar";
import { useRoute, onBeforeRouteUpdate } from "vue-router";

const route = useRoute();
const authData = SessionStorage.getItem("auth");
const selected_year = ref("");
const selected_month = ref("");
const dump_val = ref([]);
const loading = ref(false);
const filter = ref("");
const filter1 = ref("");
const notify = useNotify();
const extractStore = useExtractionStore();
const pageLoaded = ref(false);
const month = ref("");
const year = ref("");
const fsLabel = ref("FS Sources");
const accounting_record = ref(route.meta.extraction);
const page_title = ref(route.meta.title);

watch(
  () => route.meta,
  (meta) => {
    accounting_record.value = meta.extraction;
    page_title.value = meta.title;
  }
);

const initialValue = {
  // accounting_record: null,
  is_investor: 0,
  month: monthNames[new Date().getMonth()],
  year: new Date().getFullYear(),
  columns: [],
  row_datas: [],
  dividend_infos: [],
};
const data = reactive(initialValue);

const dialog = reactive({
  title: "",
  content: "",
  show: false,
  action: null,
});

const resetDatas = () => {
  month.value = new Date().getFullYear();
  year.value = null;

  fsLabel.value = "Financial Statement";
};

const handleFinalization = async () => {
  dialog.show = true;
  dialog.title = "Finalize Report";
  dialog.content =
    "Do you wish to finalize this " + accounting_record.value + "?";
  dialog.action = finalizeExtraction;
};

const checker = () => {
  const variablesToCheck = [
    { name: "Investor Type", value: data.is_investor },
    // { name: "Accounting Record", value: data.accounting_record },
    { name: "Month", value: data.month },
    { name: "Year", value: data.year },
  ];

  for (const variable of variablesToCheck) {
    if (variable.name != "Print") {
      if (variable.value == null) {
        notify.showNotify(
          "negative",
          `${variable.name} is empty.`,
          "bottom",
          "report"
        );

        pageLoaded.value = false;
        return true;
      }
    } else {
      if (variable.value == null) {
        notify.showNotify(
          "negative",
          `Please Select ${variable.name}`,
          "bottom",
          "report"
        );

        pageLoaded.value = false;
        return true;
      }
    }
  }
};

const setColumnsOfTable = () => {
  // change cols depending of prints
  switch (accounting_record.value) {
    // FINANCIAL STATEMENT REPORT
    case "balance-sheet":
      data.columns = bsCols;
      break;

    case "trial-balance":
      data.columns = tbCols;
      break;

    case "earned-from-deferred":
      data.columns = efdCols;
      break;

    case "deferred-se":
      data.columns = deferredSECols;
      break;

    case "spread-of-dividends":
      data.columns = excessCols;
      break;

    default:
      data.columns = [];
      data.row_datas = [];
      data.dividend_infos = [];
      break;
  }
};

const handleExtractDeferredSE = async () => {
  const formData = {
    is_investor: data.is_investor,
    month: data.month,
    year: data.year,
  };

  const response = await extractStore.finalizeData(
    formData,
    accounting_record.value
  );
  const { message, extracted } = response.data;

  dump_val.value = extracted;
  data.row_datas = extracted;

  setColumnsOfTable();

  notify.showNotify("positive", `${message}`, "bottom", "done_all");
  pageLoaded.value = false;
};

const handleExtract = async () => {
  pageLoaded.value = true;

  let invalid = checker();

  if (invalid) {
    return;
  }

  if (accounting_record.value == `deferred-se`) {
    notify.showDialog(
      "Are you sure?",
      "Do you want to extract and post this deferred stockholders equity",
      "YES!",
      "No",
      handleExtractDeferredSE
    );
    return;
  }

  try {
    const response = await extractStore.extractReport(
      accounting_record.value,
      data.is_investor,
      data.month,
      data.year,
      authData.UserId
    );

    if (response.data) {
      const { message, extracted } = response.data;

      selected_month.value = getMonthName(data.month);
      selected_year.value = data.year;

      if (accounting_record.value == `spread-of-dividends`) {
        dump_val.value = extracted;
        data.row_datas = extracted.excess_infos;
        data.dividend_infos = extracted.dividend_infos;
      } else {
        dump_val.value = extracted;
        data.row_datas = extracted;
        data.Posted = parseInt(extracted[0].Posted);
      }

      setColumnsOfTable();

      notify.showNotify("positive", `${message}`, "bottom", "done_all");
    }
  } catch (error) {
    data.columns = [];
    data.row_datas = [];
    data.dividend_infos = [];
    dump_val.value = [];

    notify.showNotify(
      "negative",
      `${error.response.data.message}`,
      "bottom",
      "report"
    );
  }

  resetDatas();

  pageLoaded.value = false;
};

const finalizeExtraction = async () => {
  pageLoaded.value = true;

  let invalid = checker();

  try {
    const formData = {
      is_investor: data.is_investor,
      month: data.month,
      year: data.year,
      UserId: authData.UserId,
    };

    const response = await extractStore.finalizeData(
      formData,
      accounting_record.value
    );

    notify.showNotify(
      "positive",
      `${response.data.message}`,
      "bottom",
      "done_all"
    );

    data.Posted = 1;
  } catch (error) {
    notify.showNotify(
      "negative",
      `${error.response.data.message}`,
      "bottom",
      "report"
    );
  }

  pageLoaded.value = false;
};

const handleGeneratePrint = async () => {
  pageLoaded.value = true;

  try {
    const response = await extractStore.printReport(
      accounting_record.value,
      data.is_investor,
      data.month,
      data.year
    );
    const { responseURL } = response.request;

    if (accounting_record.value == "spread-of-dividends") {
      // FOR EXCESS
      if (data.dividend_infos.length > 0) {
        const response = await extractStore.printReport(
          `excess-dividend`,
          data.is_investor,
          data.month,
          data.year
        );
        window.open(
          `${response.request.responseURL}`,
          `${accounting_record.value}-excess`,
          "status=1,toolbar=1,menubar=1"
        );
      }

      // FOR SPREAD OF DIVIDENDS
      if (data.row_datas.length > 0) {
        window.open(
          `${responseURL}`,
          `${accounting_record.value}-spread`,
          "status=1,toolbar=1,menubar=1"
        );
      }
    } else {
      window.open(
        `${responseURL}`,
        `${accounting_record.value}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    notify.showNotify(
      "negative",
      `${error.response.data.message}`,
      "bottom",
      "report"
    );
  }

  pageLoaded.value = false;
};

const watchedProperties = computed(() => [
  data.is_investor,
  accounting_record.value,
  data.month,
  data.year,
]);

watch(watchedProperties, () => {
  data.row_datas = [];
  data.dividend_infos = [];
  data.columns = [];
  selected_month.value = null;
  selected_year.value = null;
});
</script>
<template>
  <PageWrapper>
    <h5 class="text-h5 text-weight-bolder">{{ page_title }}</h5>

    <FSForm
      :data="data"
      :extract="handleExtract"
      :finalize="handleFinalization"
      :print="handleGeneratePrint"
      :accounting_record="accounting_record"
      :isLoading="pageLoaded"
      :dialog="dialog"
    />

    <div class="col-12 q-my-sm">
      <q-table
        dense
        bordered
        :rows="data.row_datas"
        :columns="data.columns"
        binary-state-sort
        no-data-label=". . ."
        :filter="filter"
        :loading="loading"
        :rows-per-page-options="[10, 20]"
      >
        <template v-slot:top>
          <h6
            class="text-subtitle1 text-bold"
            v-if="
              accounting_record == `spread-of-dividends` &&
              data.row_datas.length > 0
                ? true
                : false
            "
          >
            Stockholder's Equity & Dividend — Month of {{ selected_month }}
          </h6>

          <q-space />

          <q-btn
            flat
            class="col-2 q-mx-sm q-my-md"
            color="accent"
            text-color="black"
            label="Print"
            icon="print"
            @click="handleGeneratePrint"
            :loading="pageLoaded"
            v-if="data.row_datas.length > 0 ? true : false"
          />

          <q-input
            dense
            rounded
            outlined
            input-class="q-ml-md"
            debounce="300"
            v-model="filter"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <!-- no records -->
        <template v-slot:no-data="{ message }">
          <div class="full-width row flex-center text-black q-gutter-sm">
            <span> {{ message }} </span>
          </div>
        </template>
      </q-table>
    </div>

    <!-- EXTRA TABLE FOR SPREAD OF DIVIDEND -->
    <div class="col-12 q-my-sm">
      <q-table
        dense
        bordered
        :rows="data.dividend_infos"
        :columns="dividendCols"
        binary-state-sort
        no-data-label=". . ."
        :filter="filter1"
        :loading="loading"
        :rows-per-page-options="[10, 20]"
        v-if="
          accounting_record == `spread-of-dividends` &&
          data.dividend_infos.length > 0
            ? true
            : false
        "
      >
        <template v-slot:top>
          <h6 class="text-subtitle1 text-bold">
            Spread of Dividend — For the Year of {{ selected_year }}
          </h6>
          <q-space />

          <q-input
            dense
            rounded
            outlined
            input-class="q-ml-md"
            debounce="300"
            v-model="filter1"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <!-- no records -->
        <template v-slot:no-data="{ message }">
          <div class="full-width row flex-center text-black q-gutter-sm">
            <span> {{ message }} </span>
          </div>
        </template>
      </q-table>
    </div>
  </PageWrapper>

  <ConfirmationDialog :dialog="dialog" />
  <LoadingSpinner :isLoading="pageLoaded" />
</template>
