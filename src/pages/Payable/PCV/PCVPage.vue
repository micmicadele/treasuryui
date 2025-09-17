<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import SelectDialog from "./components/SelectDialog.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch, computed } from "vue";
import { pcv_columns, wout_action } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useNotify } from "src/hooks/useNotify";

const selected_cols = ref(pcv_columns);
const is_new = ref(false);
const selected = ref([]);
const dateFrom = ref(null);
const dateTo = ref(null);
const brCode = ref(null);
const notify = useNotify();
const authStore = useAuthStore();
const auth_user = authStore.getSessionStorage();
const dump_rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const pcvStore = usePCVStore();
const link = redirect();
const options = reactive({
  branch: [],
  dump: [],
});
const today = new Date();
const open_selection = ref(false);
const no_post = ref(null);

const dialog = reactive({
  show: false,
  title: "Select Branch",
  branch_selection: true,
  action: null,
  selected: null,
  uid: null,
});

const handleNewDialog = (type) => {
  is_new.value = true;
  dialog.show = true;

  switch (type) {
    case "post":
      dialog.branch_selection = false;
      dialog.title = "Enter branch and temporary RPCF #";
      dialog.action = () =>
        confirmAction("post", dialog.selected.value, dialog.uid, null);
      break;
    default:
      dialog.branch_selection = true;
      dialog.title = "Select branch to create new PCV";
      dialog.action = () => addNew(dialog.selected.value);
      break;
  }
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

const handlePrePostSelection = async () => {
  open_selection.value = !open_selection.value;

  if (open_selection.value == false) {
    selected.value = [];
    selected_cols.value = [...pcv_columns];
  } else {
    selected_cols.value = [...wout_action];
    if (rows.value.length == 0) {
      no_post.value = "No available record to pre-post.";
    } else {
      no_post.value = null;
    }
  }
};

const confirmAction = async (type, brcode, id, row = null) => {
  dialog.show = true;
  is_new.value = false;

  switch (type) {
    case "pre-post":
      dialog.icon = "print";
      dialog.title = "Do you want to pre-post this PCV?";
      dialog.action = () => prePostAndPrint();
      break;
    case "edit":
      dialog.icon = "edit";
      dialog.title = "Do you want to edit this PCV?";
      dialog.action = () => link.edit_page(id, brcode.trim());
      break;
    case "post":
      dialog.icon = "post_add";
      dialog.title = "Do you want to post this PCV?";
      dialog.action = () => postAndPrintRRF(brcode, id);
      break;
    case "print-pcv":
      dialog.icon = "print";
      dialog.title = "Do you want to print this PCV?";
      dialog.action = () => printPCV(brcode.trim(), id);
      break;
    // re print rrf
    case "print-rrf":
      dialog.icon = "print";
      dialog.title = "Do you want to print this RRF?";
      dialog.action = () => printRRF(brcode.trim(), id);
      break;
  }
};

const prePostAndPrint = async () => {
  notify.pageLoading(true, "Pre-posting RPCF...");

  const mapped = selected.value.map((element) => element.pcvnum);
  const brcode = selected.value[0].brcode.trim();
  const formData = {
    EmpId: auth_user.EmpId,
    pcvnumbers: mapped,
    brcode: brcode,
  };

  const post = await pcvStore.posting("pre-post1", formData);
  notify.showNotify("positive", `${post.data.message}`);

  if (post.status == 200) {
    const formPrint = {
      EmpId: auth_user.EmpId,
      brcode: brcode,
      pcvnumbers: mapped,
    };

    const print = await pcvStore.printing("pre-print1", formPrint);
    const { responseURL } = print.request;

    window.open(
      `${responseURL}`,
      `pre-post-and-pre-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  }

  dump_rows.value = await pcvStore.getCurrentDayPCV();
  selected.value = [];
  open_selection.value = false;

  notify.pageLoading(false);
};

const postAndPrintRRF = async (brcode, id) => {
  notify.pageLoading(true, "Posting RPCF...");

  let post_type = `post-2`;
  let print_type = `print-2`;

  if (auth_user.brcode == "001") {
    post_type = `post-ho`;
    print_type = `print-ho`;
  }

  const formData = {
    brcode: brcode?.trim?.() ?? brcode,
    rrfnum: id?.trim?.() ?? id,
    EmpId: auth_user.EmpId,
  };

  const post = await pcvStore.posting(post_type, formData);

  if (post.status == 200) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Success</span>",
      `<span class="text-h6">PLEASE EDIT & PRINT DV # ${post.data.dvnumber}.</span>`,
      {
        persistent: true,
        html: true,
      }
    );

    const print = await pcvStore.printing(print_type, {
      ...formData,
      dvnumber: post.data.dvnumber,
    });
    const { responseURL } = print.request;

    window.open(
      `${responseURL}`,
      `post-rrf-and-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  }

  dump_rows.value = await pcvStore.getCurrentDayPCV();
  selected.value = [];
  open_selection.value = false;

  notify.pageLoading(false);
};

const printPCV = async (brcode, pcvnum) => {
  notify.pageLoading(true, "Printing PCV...");

  const formPrint = {
    brcode: brcode?.trim?.() ?? brcode,
    pcvnum: pcvnum?.trim?.() ?? pcvnum,
  };

  try {
    const response = await pcvStore.printing("print-pcv", formPrint);
    const { responseURL } = response.request;

    window.open(
      `${responseURL}`,
      `pcv-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.error("Error printing report:", error);
  }

  notify.pageLoading(false);
};

const printRRF = async (brcode, pcvnum) => {
  notify.pageLoading(true, "Re-Printing RRF...");

  const formPrint = {
    brcode: brcode?.trim?.() ?? brcode,
    pcvnum: pcvnum?.trim?.() ?? pcvnum,
  };

  try {
    const response = await pcvStore.printing("print-3", formPrint);
    const { responseURL } = response.request;

    window.open(
      `${responseURL}`,
      `rrf-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    console.error("Error printing report:", error);
  }

  notify.pageLoading(false);
};

const rows = computed(() => {
  let filtered = dump_rows.value;

  if (open_selection.value) {
    filtered = filtered.filter(
      (item) => item.posted === "0" && item.cancelled === "0"
    );
  }

  const selectedIds = selected.value.map((row) => row.pcvnum);
  return filtered.slice().sort((a, b) => {
    const aSelected = selectedIds.includes(a.pcvnum);
    const bSelected = selectedIds.includes(b.pcvnum);

    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    return 0;
  });
});

watch(
  [brCode, dateFrom, dateTo],
  async ([newBrCode, newDateFrom, newDateTo]) => {
    if (!newBrCode && !newDateFrom && !newDateTo) {
      rows.value = [...dump_rows.value];
      return;
    }

    notify.pageLoading(true, "Fetching filtered data...");
    rows.value = [];

    try {
      const formData = {
        brcode: newBrCode,
        dateFrom: newDateFrom,
        dateTo: newDateTo,
      };

      open_selection.value = false;
      dump_rows.value = await pcvStore.pcvFilter(formData);
      rows.value = [...dump_rows.value];
    } catch (e) {
      console.error("Error fetching filtered data:", e);
      rows.value = [];
    }

    notify.pageLoading(false);
  }
);

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.branch = options.dump.filter(
      (v) => v["label"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  notify.pageLoading(true, "Loading...");

  dump_rows.value = await pcvStore.getCurrentDayPCV();

  options.branch = options.dump = await authStore.fetchBranchAccess(
    auth_user.EmpId
  );

  notify.pageLoading(false);
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="selected_cols"
      row-key="pcvnum"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      :no-data-label="
        no_post
          ? no_post
          : loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
      :selection="open_selection == true ? 'multiple' : 'none'"
      v-model:selected="selected"
    >
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="handleNewDialog(`new`)"
        />
        <q-btn-group push class="q-mx-sm">
          <q-btn
            push
            label="Select PCV"
            icon="select_all"
            :disable="rows.length === 0"
            @click="handlePrePostSelection"
          />
          <q-btn
            push
            label="Pre-Post"
            icon="dynamic_feed"
            :disable="selected.length === 0"
            @click="confirmAction(`pre-post`, null, null)"
          />
        </q-btn-group>

        <q-btn
          push
          label="Post RPCF"
          icon="send"
          color="primary"
          @click="handleNewDialog(`post`)"
        />

        <q-space />

        <q-input
          class="q-mr-sm"
          outlined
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
                use-input
                fill-input
                hide-selected
                @filter="filterFn"
                v-model="brCode"
                :options="options.branch"
                option-label="label"
                option-value="value"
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

      <template v-slot:body-cell-status="props">
        <q-td>
          <ChipStatus :status="props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            class="q-mx-xs"
            v-if="props.row.posted == 0 && props.row.cancelled == 0"
            @click="confirmAction(`edit`, props.row.brcode, props.row.pcvnum)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>

          <!-- <q-btn
            dense
            round
            flat
            icon="post_add"
            align="center"
            class="q-mx-xs"
            v-if="props.row.posted == 0 && props.row.cancelled == 0"
            @click="
              confirmAction(
                `post`,
                props.row.brcode,
                props.row.pcvnum,
                props.row
              )
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post RPCF
            </q-tooltip>
          </q-btn> -->

          <q-btn-dropdown class="q-ml-xs" flat dense color="dark" icon="print">
            <!-- RRF -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                v-if="
                  props.row.posted == 1 &&
                  props.row.cancelled == 0 &&
                  props.row.rrfnumber != 0
                "
                @click="
                  confirmAction(`print-rrf`, props.row.brcode, props.row.rrfnum)
                "
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="adf_scanner"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Re-print RRF</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
            <!-- PCV -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                v-if="props.row.posted == 0 && props.row.cancelled == 0"
                @click="
                  confirmAction(`print-pcv`, props.row.brcode, props.row.pcvnum)
                "
              >
                <q-item-section avatar>
                  <q-avatar
                    icon="receipt_long"
                    color="primary"
                    text-color="white"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print PCV</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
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

  <SelectDialog :dialog="dialog" :options="options.branch" v-if="is_new" />
  <ConfirmationDialog
    :dialog="dialog"
    :options="options.branch"
    v-if="!is_new"
  />
</template>
