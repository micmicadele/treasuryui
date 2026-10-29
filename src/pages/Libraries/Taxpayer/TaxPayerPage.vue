<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import useAuthStore from "src/stores/auth-user/auth-store";
import { onMounted, ref, reactive } from "vue";
import { useTaxPayerStore } from "src/stores/taxpayer-store/taxpayer-store";
import { columns } from "./constants/columns";
import { redirect } from "./constants/taxpayer-routes";
import { ParseCurrency } from "src/hooks/useDataManipulation";
import { useNotify } from "src/hooks/useNotify";

const { success, danger, info, pageLoading } = useNotify();
const { getSessionStorage } = useAuthStore();
const currentUser = getSessionStorage();
const utils = reactive({
  rows: [],
  loading: false,
  filter: "",
});

const taxPayerStore = useTaxPayerStore();
const link = redirect();
const $q = useQuasar();

const getAllTaxPayers = async () => {
  utils.loading = true;
  const response = await taxPayerStore.getTaxPayers();

  utils.rows = response;
  utils.loading = false;
  return;
};

const changeStatus = async (params) => {
  pageLoading(true);

  try {
    const response = await taxPayerStore.changeStatus({
      uid: params.uid,
      UserID: currentUser?.EmpId,
    });

    success(response?.data?.message || "Status has been updated");
    await getAllTaxPayers();
  } catch (error) {
    danger(error?.response?.data?.message || "Something went wrong!");
  }

  pageLoading(false);
  return;
};

const confirmAction = (type, params) => {
  $q.dialog({
    title: "Confirm",
    message: `Are you sure?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (type) {
      case "change-status":
        changeStatus(params);
        break;
      case "edit":
        link.edit_page(params.uid);
        break;
    }
  });
};

onMounted(async () => {
  await getAllTaxPayers();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="utils.rows"
      :columns="columns"
      row-key="uid"
      :filter="utils.filter"
      :loading="utils.loading"
      :rows-per-page-options="[20, 30, 40]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="q-gutter-md">
          <q-btn
            push
            icon="add"
            label="New"
            color="primary"
            @click="link.add_page()"
          />
        </div>
        <q-space />

        <q-input
          outlined
          dense
          debounce="300"
          v-model="utils.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-Individual="props">
        <q-td>
          {{ props.row.Individual == 1 ? "Individual" : "Supplier" }}
        </q-td>
      </template>
      <template v-slot:body-cell-vat="props">
        <q-td>
          {{ props.row.vat == 1 ? "VATABLE" : "NON-VATABLE" }}
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.status == 1"
            dense
            round
            flat
            :icon="'edit'"
            color="black"
            align="center"
            @click="confirmAction('edit', { uid: props.row.uid })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            :icon="'change_circle'"
            :color="props.row.status == 1 ? 'red' : 'green'"
            align="center"
            @click="confirmAction('change-status', { uid: props.row.uid })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ props.row.status == 1 ? "Tag as Active" : "Tag as Inactive" }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
