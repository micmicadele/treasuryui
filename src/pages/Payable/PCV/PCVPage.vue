<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import SelectDialog from "./components/SelectDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { pcv_columns } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useNotify } from "src/hooks/useNotify";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";

const is_new = ref(false);
const selected = ref([]);
const dateFrom = ref(null);
const dateTo = ref(null);
const brCode = ref(null);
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

const handlePrePost = async () => {
  is_new.value = false;
  dialog.show = true;
  dialog.title = "Pre-Post";
  dialog.action = prePost;
};

const prePost = async () => {
  try {
    const formData = {
      ...selected.value[0],
    };

    const response = await pcvStore.prePost(formData);

    if (response) {
      notify.showNotify("positive", "Pre-Post successful.");
    }
  } catch (error) {
    notify.showNotify("negative", "Pre-Post failed.");
  }
};

const handleOnSelectBranchDialog = () => {
  dialog.show = true;
  dialog.title = "Select Branch";
  dialog.branch_selection = true;
  dialog.action = () => addNew(dialog.selected.brcode);
};

const addNew = (brcode) => {
  is_new.value = true;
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

const handlePrint = async (brcode, pcvnum) => {
  loading.value = true;

  try {
    const response = await pcvStore.printPCV(
      brcode?.trim?.() ?? brcode,
      pcvnum?.trim?.() ?? pcvnum
    );
    const { responseURL } = response.request;

    window.open(
      `${responseURL}`,
      `pcv-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.error("Error printing report:", error);
  }

  loading.value = false;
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

watch(
  [brCode, dateFrom, dateTo],
  async ([newBrCode, newDateFrom, newDateTo]) => {
    if (!newBrCode && !newDateFrom && !newDateTo) {
      rows.value = [...dump_rows.value];
      return;
    }

    loading.value = true;

    try {
      const formData = {
        brCode: newBrCode,
        dateFrom: newDateFrom,
        dateTo: newDateTo,
      };

      rows.value = await pcvStore.pcvFilter(formData);
    } catch (e) {
      console.error("Error fetching filtered data:", e);
      rows.value = [];
    }

    loading.value = false;
  }
);

onMounted(async () => {
  dump_rows.value = await pcvStore.getAllPCV(current_month, current_year);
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
      row-key="pcvnum"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
      selection="single"
      v-model:selected="selected"
    >
      <template v-slot:top>
        <q-btn-group push>
          <q-btn
            push
            label="New"
            icon="add"
            color="primary"
            @click="handleOnSelectBranchDialog"
          />
          <q-btn
            push
            label="Pre-Post"
            icon="dynamic_feed"
            :disable="selected.length === 0"
            @click="handlePrePost"
          />
          <q-btn
            push
            label="Post"
            icon="post_add"
            :disable="selected.length === 0"
            @click="handlePostRPCF"
          />
        </q-btn-group>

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
            icon="print"
            align="center"
            @click="handlePrint(props.row.brcode, props.row.pcvnum)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>

  <SelectDialog :dialog="dialog" :options="branches" v-if="is_new" />
  <SelectDialog :dialog="dialog" :options="branches" v-if="!is_new" />
</template>
