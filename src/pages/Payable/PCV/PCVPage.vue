<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { pcv_columns } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import SelectDialog from "src/components/SelectDialog.vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotify } from "src/hooks/useNotify";

const notify = useNotify();
const libStore = useLibraryStore();
const authStore = useAuthStore();
const dump_rows = ref([]);
const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const pcvStore = usePCVStore();
const link = redirect();
const branches = ref([]);
const today = new Date();
const current_month = String(today.getMonth() + 1).padStart(2, "0"); // "08"
const current_year = String(today.getFullYear());

const dialog = reactive({
  show: false,
  title: "Select Branch",
  action: null,
  selected: null,
});

const handleOnSelectBranchDialog = () => {
  dialog.show = true;
  dialog.action = () => addNew();
};

const addNew = () => {
  console.log(dialog.selected);
  if (
    dialog.selected == null ||
    dialog.selected.value == null ||
    dialog.selected.value == undefined ||
    dialog.selected.value == ""
  ) {
    notify.showNotify("warning", "Please select branch.");
    return;
  }
  link.add_page(dialog.selected.value);
};

onMounted(async () => {
  dump_rows.value = await pcvStore.getAllPCV(current_month, current_year);
  rows.value = dump_rows.value;
  branches.value = await authStore.fetchBranchAccess();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="pcv_columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="handleOnSelectBranchDialog"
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
            @click="link.edit_page(props.row.bankid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>

  <SelectDialog :dialog="dialog" :options="branches" />
</template>
