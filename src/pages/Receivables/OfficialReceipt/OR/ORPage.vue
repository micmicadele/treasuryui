<script setup>
import moment from "moment";
import { date, useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive } from "vue";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/route-names.js";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";

const routeTo = redirect();
const { success, danger } = useNotify();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const { getORDetails, cancelOfficialReceipt, printOfficialReceipt } =
  useOfficialReceiptStore();
const $q = useQuasar();

const utility = reactive({
  filter: "",
  brcode: "",
  dateFrom: "",
  dateTo: "",
  loading: false,
});

const data = reactive({
  rows: [],
  row_val: { OrNumber: "", BrCode: "", UniqueId: "" },
});

const getOR = async () => {
  utility.loading = true;

  const formData = {
    BrCode: null,
    DatePeriods: null,
  };

  try {
    const response = await getORDetails(formData);

    data.rows = response;
  } catch (error) {}

  utility.loading = false;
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

    const { responseURL } = response?.request;

    window.open(
      responseURL,
      `OR-#${formData.OrNumber}|${formData.BrCode}`,
      "width=800,height=600"
    );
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
};

onMounted(() => {
  getOR();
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
      no-data-label="No Records Available."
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
                :options="[]"
                option-label="brloc"
                option-value="brcode"
                emit-value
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
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date mask="YYYY-MM-DD" />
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
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date mask="YYYY-MM-DD" />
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
            color="red"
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
            color="primary"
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
