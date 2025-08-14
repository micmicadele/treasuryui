<script setup>
import { useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive } from "vue";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import { redirect } from "./constants/route-names.js";
import useAuthStore from "src/stores/auth-user/auth-store";

const routeTo = redirect();
const authStore = useAuthStore();
const { getORSeriesOfBranches } = useOfficialReceiptStore();
const $q = useQuasar();

const utility = reactive({
  filter: "",
  loading: false,
});

const data = reactive({
  rows: [],
  row_val: { BrCode: "" },
});

const getOR = async () => {
  utility.loading = true;

  const user = authStore.getSessionStorage();

  try {
    const response = await getORSeriesOfBranches(user?.EmpId);

    data.rows = response;
  } catch (error) {
    console.log(error);
  }

  utility.loading = false;
};

const confirmAction = (action, rowValue) => {
  Object.keys(data.row_val).forEach((key) => {
    data.row_val[key] = rowValue[key] || "";
  });

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${action} this OR Series?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (action) {
      case "edit":
        routeTo.edit_page(data.row_val?.BrCode);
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
          dense
          flat
          icon="add"
          label="New OR Series"
          color="green"
          @click="routeTo.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Official Receipt Series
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

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="primary"
            icon="edit"
            dense
            flat
            @click="confirmAction('edit', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Series
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
