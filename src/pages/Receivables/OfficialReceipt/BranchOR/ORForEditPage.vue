<script setup>
import { useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/route-names.js";
import { useBranchORStore } from "src/stores/Receivables/branch-or-store/official-receipt";
import LoadingComponent from "src/components/LoadingComponent.vue";

const routeTo = redirect();
const { success, danger } = useNotify();
const { fetchData, submitForm } = useBranchORStore();
const $q = useQuasar();

const utility = reactive({
  filter: "",
  loading: false,
});

const data = reactive({
  rows: [],
  row_val: { OrNumber: "", BrCode: "", id: "", OrUniqueId: "" },
});

const getOR = async () => {
  utility.loading = true;

  try {
    const response = await fetchData({}, "or-for-edit");

    const { data: orRows } = response;

    data.rows = orRows;
  } catch (error) {
    data.rows = [];
  }

  utility.loading = false;
  return;
};

const cancelOR = async () => {
  utility.loading = true;

  const formData = {
    ornumber: data.row_val?.OrNumber,
    brcode: data.row_val?.BrCode,
    id: data.row_val?.id,
    uniqueID: data.row_val?.OrUniqueId,
  };

  try {
    const response = await submitForm(formData, "cancel-or");

    success(response?.data?.message || "OR cancelled successfully.");
    getOR();
  } catch (error) {
    danger(error?.response?.data?.message || "Failed to cancel OR");
  }

  utility.loading = false;
  return;
};

const disapproveOR = async () => {
  utility.loading = true;

  const formData = {
    ornumber: data.row_val?.OrNumber,
    brcode: data.row_val?.BrCode,
    id: data.row_val?.id,
  };

  try {
    const response = await submitForm(formData, "disapprove-request");

    success(response?.data?.message || "Request was disapproved.");
    getOR();
  } catch (error) {
    danger(error?.response?.data?.message || "Failed to disapprove request");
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
    message: `Are you sure you want to ${action} this ${
      action == "disapprove" ? "request" : "Official Receipt"
    }?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (action) {
      case "disapprove":
        disapproveOR();
        break;
      case "cancel":
        cancelOR();
        break;
      case "edit":
        routeTo.edit_page(
          data.row_val.BrCode,
          data.row_val.OrNumber,
          data.row_val?.id,
          data.row_val?.OrUniqueId
        );
        break;
    }
  });

  return;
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
      :no-data-label="
        utility.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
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

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            v-if="props.row.Type == 'edit'"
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
            v-if="props.row.Type == 'cancel'"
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
            icon="thumb_down"
            dense
            flat
            @click="confirmAction('disapprove', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Disapprove Request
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

    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>
