<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { columns } from "./constants/columns";
import { redirect } from "./constants/bank-accounts-routes";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const bankStore = useBankProfilingStore();

const link = redirect();

const getBankAccounts = async () => {
  const response = await bankStore.getBankAccounts();
  console.log(response);
  return response;
};

const editBank = (id) => link.edit_page(id);

onMounted(async () => {
  rows.value = await getBankAccounts();
  loading.value = false;
});
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[20, 30, 40]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="editBank(props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
