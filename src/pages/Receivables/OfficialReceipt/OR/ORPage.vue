<script setup>
import moment from "moment";
import { date, useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive, watch } from "vue";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/route-names.js";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import { printPopUp } from "src/hooks/printUtility";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";

const routeTo = redirect();
const { success, danger } = useNotify();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { getORDetails, cancelOfficialReceipt, printOfficialReceipt } =
  useOfficialReceiptStore();
const { fetchLibrary } = useLibrariesStore();
const $q = useQuasar();
const today = moment().format("YYYY-MM-DD");

const utility = reactive({
  filter: "",
  brcode: "",
  dateFrom: today,
  dateTo: today,
  loading: false,
});

const data = reactive({
  rows: [],
  row_val: { OrNumber: "", BrCode: "", UniqueId: "" },
  branches: { main: [], dump: [] },
});

//for select filter
const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    data.branches["main"] = data.branches["dump"].filter(
      (v) =>
        v["branch_location"].toLocaleLowerCase().indexOf(needle) > -1 ||
        v["branch_code"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

watch(
  () => [utility.dateFrom, utility.dateTo],
  ([newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo) {
        utility.dateTo = newFrom;
      } else if (moment(newTo).isBefore(moment(newFrom))) {
        utility.dateTo = newFrom;
      }
    }

    if (newTo) {
      if (!newFrom) {
        utility.dateFrom = newTo;
      } else if (moment(newFrom).isAfter(moment(newTo))) {
        utility.dateFrom = newTo;
      }
    }
  }
);

const getDetails = async () => {
  utility.loading = true;

  try {
    const res = await fetchLibrary({}, "branches");

    const { data: brData } = res;

    data.branches["main"] = data.branches["dump"] = brData;
  } catch (e) {
    data.branches["main"] = data.branches["dump"] = [];
  }

  utility.loading = false;
  return;
};

const getOR = async () => {
  utility.loading = true;

  const formData = {
    BrCode: utility.brcode || null,
    DatePeriods: { start: utility.dateFrom, end: utility.dateTo },
    empid: currentUser?.EmpId || null,
  };

  try {
    const response = await getORDetails(formData);
    console.log(response);
    data.rows = response;
  } catch (error) {
    data.rows = [];
  }

  utility.loading = false;
  return;
};

const printOR = async () => {
  utility.loading = true;

  const formData = {
    OrNumber: data.row_val?.OrNumber,
    BrCode: data.row_val?.BrCode,
    UniqueId: data.row_val?.UniqueId,
  };

  try {
    const response = await printOfficialReceipt(formData);

    printPopUp(`OR-#${formData.OrNumber}|${formData.BrCode}`, response);
  } catch (error) {
    danger(`${error?.response?.data?.message || "Failed to print OR"}`);
  }

  utility.loading = false;
  return;
};

const cancelOR = async () => {
  utility.loading = true;

  const formData = {
    OrNumber: data.row_val?.OrNumber,
    BrCode: data.row_val?.BrCode,
    UniqueId: data.row_val?.UniqueId,
    UserID: currentUser.EmpId,
  };

  try {
    const response = await cancelOfficialReceipt(formData);

    success(response?.data?.message || "OR cancelled successfully.");
    getOR();
  } catch (error) {
    danger("Failed to cancel OR");
  }

  utility.loading = false;
  return;
};

const confirmAction = (action, rowValue) => {
  Object.keys(data.row_val).forEach((key) => {
    data.row_val[key] = rowValue[key] || "";
  });

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${action} this Official Receipt?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (action) {
      case "cancel":
        cancelOR();
        break;
      case "edit":
        routeTo.edit_page(data.row_val?.UniqueId);
        break;
      case "print":
        printOR();
        break;
    }
  });

  return;
};

watch(
  () => [utility.brcode, utility.dateFrom, utility.dateTo],
  () => {
    getOR();
  }
);

onMounted(() => {
  getOR();
  getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="bal_columns"
      row-key="UniqueId"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[
        10,
        20,
        30,
        40,
        50,
        data?.rows?.length ? data?.rows.length : 100,
      ]"
      :no-data-label="
        utility.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="routeTo.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Official Receipt
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-input
          v-model="utility.filter"
          dense
          debounce="300"
          placeholder="Search"
          class="q-mr-md"
          outlined
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <!-- Branch Code -->
              <q-select
                dense
                outlined
                clearable
                use-input
                hide-selected
                fill-input
                @filter="filterFn"
                :options="data.branches['main']"
                option-label="branch_location"
                option-value="branch_code"
                emit-value
                v-model="utility.brcode"
                map-options
                label="Select Branch"
                :null-value="null"
              />

              <!-- Date From -->
              <q-input
                clearable
                dense
                outlined
                mask="####-##-##"
                placeholder="Date From"
                v-model="utility.dateFrom"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.dateFrom" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <!-- Date To -->
              <q-input
                clearable
                dense
                outlined
                mask="####-##-##"
                placeholder="Date To"
                v-model="utility.dateTo"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.dateTo" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-card-section>
            <q-separator />
          </q-card>
        </BaseTableFilter>
      </template>

      <template v-slot:body-cell-OrDate="props">
        <q-td :props="props">
          {{ props.row.OrDate ? moment(props.row.OrDate).format("ll") : "N/A" }}
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="black"
            icon="cancel"
            dense
            flat
            @click="confirmAction('cancel', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel Official Receipt
            </q-tooltip>
          </q-btn>
          <q-btn
            color="black"
            icon="edit"
            dense
            flat
            @click="confirmAction('edit', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Official Receipt
            </q-tooltip>
          </q-btn>
          <q-btn
            color="black"
            icon="print"
            dense
            flat
            @click="confirmAction('print', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Official Receipt
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <!-- no records -->
      <template v-slot:no-data="{ message }">
        <div class="full-width row flex-center text-black q-gutter-sm">
          <span> {{ message }} </span>
        </div>
      </template>
    </q-table>
  </PageWrapper>
</template>
