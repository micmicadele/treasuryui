<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import SelectDialog from "./components/SelectDialog.vue";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import SignatoriesDialog from "./components/SignatoriesDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch, computed } from "vue";
import { pcv_columns, wout_action } from "./constants/columns";
import { redirect } from "./constants/route-names.js";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useNotify } from "src/hooks/useNotify";
import moment from "moment";
import LoadingComponent from "src/components/LoadingComponent.vue";

const selected_cols = ref(pcv_columns);
const is_new = ref(false);
const notify = useNotify();
const authStore = useAuthStore();
const auth_user = authStore.getSessionStorage();
const $q = useQuasar();
const pcvStore = usePCVStore();
const link = redirect();
const today = moment().format("YYYY-MM-01");
const endOfMonth = moment().format("YYYY-MM-DD");

const utility = reactive({
  dateFrom: today,
  dateTo: endOfMonth,
  brcode: null,
  loading: false,
  filter: "",
});

const data = reactive({
  selected: [],
  rows: [],
  dump: [],
});

const options = reactive({
  branch: [],
  dump: [],
});

const open_selection = ref(false);
const no_post = ref(null);
const sig_dialog = ref(false);
const sig_brcode = ref("");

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
        confirmAction("post", dialog.selected, dialog.uid, null);
      break;
    default:
      dialog.branch_selection = true;
      dialog.title = "Select branch to create new PCV";
      dialog.action = () => addNew(dialog.selected);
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
  console.log(open_selection.value);
  if (open_selection.value == false) {
    data.selected = [];
    selected_cols.value = [...pcv_columns];
    data.rows = data.dump;
  } else {
    // show all pending only
    data.rows = data.dump.filter(
      (item) => Number(item.posted) === 0 && Number(item.cancelled) === 0
    );

    selected_cols.value = [...wout_action];
    if (data.rows.length == 0) {
      no_post.value = "No available record to pre-post.";
      notify.showNotify("warning", "No available record to pre-post.");
      open_selection.value = false;
    } else {
      no_post.value = null;
    }
  }
};

const confirmAction = async (type, brcode, id, row = null) => {
  dialog.show = true;
  is_new.value = false;

  switch (type) {
    case "cancel":
      dialog.icon = "print";
      dialog.title = "Do you want to cancel this PCV?";
      dialog.action = () => cancelPCV(id, brcode);
      break;
    case "pre-post":
      // Skip the generic confirm; the signatory dialog (with its own Confirm/Cancel)
      // is the confirmation step and lets the user review signatories before committing.
      dialog.show = false;
      openSignatoryDialog();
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
    case "print-rrf":
      dialog.icon = "print";
      dialog.title = "Do you want to print this RRF?";
      dialog.action = () => printRRF(brcode.trim(), id);
      break;
  }
};

const cancelPCV = async (id, brcode) => {
  utility.loading = true;

  const cancel = await pcvStore.cancelPCV({
    pcvnum: id,
    brcode: brcode,
    EmpId: auth_user.EmpId,
  });

  notify.showNotify("positive", `${cancel.data.message}`);

  const formData = {
    brcode: utility.brcode,
    dateFrom: utility.dateFrom,
    dateTo: utility.dateTo,
    empid: auth_user.EmpId,
  };

  data.rows = data.dump = await pcvStore.pcvFilter(formData);

  data.selected = [];
  open_selection.value = false;
  utility.loading = false;
};

const openSignatoryDialog = () => {
  if (!data.selected.length) {
    notify.showNotify("warning", "Please select at least one PCV.");
    return;
  }
  sig_brcode.value = data.selected[0].brcode.trim();
  sig_dialog.value = true;
};

const onSignatoriesConfirmed = (signatories) => {
  prePostAndPrint(signatories);
};

const prePostAndPrint = async (signatories) => {
  utility.loading = true;
  const mapped = data.selected.map((element) => element.pcvnum);
  const brcode = data.selected[0].brcode.trim();
  const formData = {
    EmpId: auth_user.EmpId,
    pcvnumbers: mapped,
    brcode: brcode,
    signatories,
  };

  const post = await pcvStore.posting("pre-post1", formData);

  // posting() returns undefined on error (validation / server) after notifying the user.
  if (!post) {
    utility.loading = false;
    return;
  }

  notify.showNotify("positive", `${post.data.message}`);

  if (post.status == 200) {
    const formPrint = {
      EmpId: auth_user.EmpId,
      brcode: brcode,
      pcvnumbers: mapped,
      temp_rrfnumber: post.data.temp_rrfnumber,
      signatories,
    };

    await pcvStore.printing("pre-print1", formPrint);
  }

  data.selected = [];
  open_selection.value = false;
  utility.dump = await pcvStore.getCurrentDayPCV();

  utility.loading = false;
};

const postAndPrintRRF = async (brcode, id) => {
  utility.loading = true;

  let post_type = `post-2`;
  let print_type = `print-2`;

  if (auth_user.brcode == "001") {
    post_type = `post-ho`;
    print_type = `print-ho`;
  }

  const formData = {
    BrCode: brcode?.trim?.() ?? brcode,
    rrfnumber: id?.trim?.() ?? id,
    EmpId: auth_user.EmpId,
  };

  const post = await pcvStore.posting(post_type, formData);

  if (post.status == 200) {
    if (auth_user.brcode == "001") {
      notify.showDialog(
        "<span class='text-h5 text-bold'>Success</span>",
        `<span class="text-h6">PLEASE EDIT & PRINT DV # ${post.data.dvnumber}.</span>`,
        {
          persistent: true,
          html: true,
        }
      );
    }
    await pcvStore.printing(print_type, {
      ...formData,
      dvnumber: post.data.dvnumber,
      rrfnumber: post.data.rrfnumber,
    });
  }

  utility.dump = await pcvStore.getCurrentDayPCV();
  data.selected = [];
  open_selection.value = false;

  utility.loading = false;
};

const printPCV = async (brcode, pcvnum) => {
  utility.loading = true;

  const formPrint = {
    BrCode: brcode?.trim?.() ?? brcode,
    pcvNumber: pcvnum?.trim?.() ?? pcvnum,
  };

  try {
    await pcvStore.printing("print-pcv", formPrint);
  } catch (error) {
    console.error("Error printing report:", error);
  }

  utility.loading = false;
};

const printRRF = async (brcode, id) => {
  utility.loading = true;

  const formPrint = {
    brcode: brcode?.trim?.() ?? brcode,
    rrfnumber: id?.trim?.() ?? id,
    mybrcode: auth_user.brcode,
  };

  try {
    await pcvStore.printing("print-3", formPrint);
  } catch (error) {
    console.error("Error printing report:", error);
  }

  utility.loading = false;
};

const fetchData = async () => {
  utility.loading = true;
  const session_brcode = SessionStorage.getItem("brcode");

  if (session_brcode) {
    utility.brcode = session_brcode;
  }

  try {
    const formData = {
      brcode: utility.brcode,
      dateFrom: utility.dateFrom,
      dateTo: utility.dateTo,
      empid: auth_user.EmpId,
    };

    open_selection.value = false;
    data.rows = data.dump = await pcvStore.pcvFilter(formData);
  } catch (e) {
    data.rows = data.dump = [];
  }
  console.log(data.rows);
  utility.loading = false;
};

watch(
  () => [utility.brcode, utility.dateFrom, utility.dateTo],
  ([brCode, newFrom, newTo]) => {
    // Check session storage for brcode

    if (brCode) {
      dialog.selected = brCode;
      SessionStorage.remove("brcode");
    }

    if (newFrom) {
      if (!newTo) {
        utility.dateTo = newFrom;
      } else if (moment(newTo).isBefore(moment(newFrom))) {
        utility.dateTo = newFrom;
      }
    }

    if (newTo) {
      if (!newFrom) {
        utility.dateFrom = newTo;
      } else if (moment(newFrom).isAfter(moment(newTo))) {
        utility.dateFrom = newTo;
      }
    }

    fetchData();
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
  options.branch = options.dump = await authStore.fetchBranchAccess(
    auth_user.EmpId
  );

  fetchData();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="selected_cols"
      row-key="pcvnum"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      :no-data-label="
        no_post
          ? no_post
          : utility.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
      :selection="open_selection == true ? 'multiple' : 'none'"
      v-model:selected="data.selected"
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
            :disable="
              utility.brcode == null ||
              utility.brcode == '' ||
              data.rows.length == 0
            "
            :label="open_selection ? 'Close Selection' : 'Select PCV'"
            :icon="open_selection ? 'close' : 'select_all'"
            @click="handlePrePostSelection"
          >
            <q-tooltip>
              {{
                utility.brcode == null || utility.brcode == ""
                  ? "Please select branch first."
                  : open_selection
                  ? "Close selection mode."
                  : "Select multiple PCV to pre-post."
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            push
            label="Pre-Post"
            icon="dynamic_feed"
            :disable="data.selected.length === 0"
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
          v-model="utility.filter"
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
                v-model="utility.brcode"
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
                v-model="utility.dateFrom"
                mask="####-##-##"
                placeholder="Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.dateFrom" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <!-- Date To -->
              <q-input
                clearable
                dense
                outlined
                v-model="utility.dateTo"
                mask="####-##-##"
                placeholder="Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.dateTo" mask="YYYY-MM-DD" />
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
            :disable="props.row.posted != 0 || props.row.cancelled != 0"
            @click="confirmAction(`edit`, props.row.brcode, props.row.pcvnum)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted != 0 && props.row.cancelled != 0
                  ? "Cannot edit posted/cancelled PCV"
                  : "Edit PCV"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="cancel"
            align="center"
            :disable="props.row.cancelled == 1 || props.row.posted == 1"
            class="q-mx-xs"
            @click="confirmAction(`cancel`, props.row.brcode, props.row.pcvnum)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.cancelled == 1 || props.row.posted == 1
                  ? "Cannot Cancel PCV"
                  : "Cancel PCV"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn-dropdown
            class="q-ml-xs"
            flat
            dense
            color="dark"
            icon="print"
            :disable="props.row.cancelled == 1"
          >
            <!-- PCV -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                :disable="props.row.cancelled == 1"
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
                <q-tooltip>
                  {{
                    props.row.posted != 0 || props.row.cancelled != 0
                      ? "Cannot print posted/cancelled PCV"
                      : "Print PCV"
                  }}
                </q-tooltip>
              </q-item>
            </q-list>
            <!-- RRF -->
            <q-list>
              <q-item
                clickable
                v-close-popup
                :disable="
                  (props.row.posted == 0 && props.row.rrfnum == 0) ||
                  props.row.cancelled == 1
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
                  <q-item-label>
                    {{ props.row.posted == 1 ? "Print RRF" : "Temp RRF" }}
                  </q-item-label>
                </q-item-section>
                <q-tooltip>
                  {{
                    props.row.posted != 1 && props.row.cancelled != 0
                      ? "Cannot print unposted/cancelled RRF"
                      : props.row.rrfnum == 0
                      ? "No RRF number found"
                      : "Print Termporary RRF"
                  }}
                </q-tooltip>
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
  <SignatoriesDialog
    v-model="sig_dialog"
    :brcode="sig_brcode"
    :empid="String(auth_user.EmpId)"
    @confirm="onSignatoriesConfirmed"
  />
  <LoadingComponent :isSubmitting="utility.loading" />
</template>
