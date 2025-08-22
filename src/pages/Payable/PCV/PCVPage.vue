<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import SelectDialog from "./components/SelectDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { pcv_columns } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useNotify } from "src/hooks/useNotify";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";

const authData = SessionStorage.getItem("auth-user").user;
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
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const handleOnSelectBranchDialog = () => {
  dialog.show = true;
  dialog.title = "Select Branch";
  dialog.branch_selection = true;
  dialog.action = () => addNew(dialog.selected.brcode);
};

const addNew = (brcode) => {
  if (
    dialog.selected == null ||
    brcode == undefined ||
    brcode == null ||
    brcode == ""
  ) {
    notify.showNotify("warning", "Please select branch.");
    return;
  }

  link.add_page(brcode);
};

const handlePostRPCF = () => {
  dialog.show = true;
  dialog.title = "Input RPCF & Branch";
  dialog.branch_selection = false;

  dialog.action = () => postRPCF();
};

const postRPCF = () => {
  let brcode = dialog.selected?.brcode;
  let id = dialog.uid;

  if (dialog.selected == null || !brcode || !id) {
    let message = "";
    if (!brcode) message = "branch";
    else if (!id || id == undefined || id == null || id == "")
      message = "number";

    notify.showNotify("warning", "Please select " + message + ".");
    return;
  }

  link.posting_page(id, brcode);
};

onMounted(async () => {
  dump_rows.value = await pcvStore.getAllPCV("01", current_year);
  rows.value = [...dump_rows.value];
  branches.value = await pcvStore.getUserBranches(authData.EmpId);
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
      selection="multiple"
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
        <q-btn
          dense
          flat
          icon="post_add"
          label="post"
          color="primary"
          class="q-mx-lg"
          @click="handlePostRPCF"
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

        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <!-- Branch Code -->
              <q-select
                dense
                outlined
                clearable
                v-model="brCode"
                :options="branches"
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
                v-model="dateFrom"
                mask="####-##-##"
                placeholder="Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="dateFrom" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <!-- Date To -->
              <q-input
                clearable
                dense
                outlined
                v-model="dateTo"
                mask="####-##-##"
                placeholder="Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="dateTo" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </q-card-section>
            <q-separator />
          </q-card>
        </BaseTableFilter>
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
