<script setup>
import moment from "moment";
import { useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/route-names.js";
import { useDVStore } from "src/stores/Payables/dv-store";

const routeTo = redirect();
const { success, danger } = useNotify();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { fetchData, submitForm, printReport } = useDVStore();

const $q = useQuasar();

const utility = reactive({
  filter: "",
  loading: false,
});

const data = reactive({
  rows: [],
  row_val: { dvnumber: "", brcode: "", type: "" },
});

const getDV = async () => {
  utility.loading = true;

  const formData = {
    brcode: null,
    empid: null,
    fromDate: null,
    toDate: null,
  };

  try {
    const response = await fetchData(formData, "dv");

    data.rows = response;
  } catch (error) {
    data.rows = [];
  }

  utility.loading = false;
};

const print = async () => {
  utility.loading = true;

  const formData = {
    dvnumber: data.row_val?.dvnumber,
    brcode: data.row_val?.brcode,
  };

  try {
    const response = await printReport(formData, data.row_val?.type);

    window.open(
      response,
      `${data.row_val?.type}-#${formData.dvnumber}|${formData.brcode}`,
      "width=800,height=600"
    );
  } catch (error) {
    danger(`${error?.response?.data?.message || "Failed to print OR"}`);
  }

  utility.loading = false;
  return;
};

const cancelDV = async () => {
  utility.loading = true;

  const formData = {
    dvnumber: data.row_val?.dvnumber,
    brcode: data.row_val?.brcode,
  };

  try {
    const response = await submitForm(formData, "cancel-dv");

    success(response?.data?.message || "DV has been cancelled.");
    getOR();
  } catch (error) {
    danger("Failed to cancel DV");
  }

  utility.loading = false;
};

const confirmAction = (action, rowValue) => {
  Object.keys(data.row_val).forEach((key) => {
    data.row_val[key] = rowValue[key] || "";
  });

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${action} this Disbursement Voucher?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    // switch (action) {
    //   case "cancel":
    //     cancelDV();
    //     break;
    //   case "edit":
    //     routeTo.edit_page(data.row_val?.dvnumber, data.row_val?.brcode);
    //     break;
    //   case "print":
    //     print();
    //     break;
    // }
  });
};

onMounted(() => {
  getDV();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="bal_columns"
      row-key="dvnumber"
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
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New OR"
          color="green"
          @click="routeTo.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New DV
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
      </template>

      <template v-slot:body-cell-OrDate="props">
        <q-td :props="props">
          {{ props.row.OrDate ? moment(props.row.OrDate).format("ll") : "N/A" }}
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="red"
            icon="cancel"
            dense
            flat
            @click="confirmAction('cancel', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel Disbursement Voucher
            </q-tooltip>
          </q-btn>
          <q-btn
            color="primary"
            icon="edit"
            dense
            flat
            @click="confirmAction('edit', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Disbursement Voucher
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
              Print Disbursement Voucher
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
