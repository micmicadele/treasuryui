<script setup>
import moment from "moment";
import { useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { bal_columns } from "./constants/columns";
import { onMounted, reactive, watch } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/route-names.js";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { printPopUp } from "src/hooks/printUtility";
import LoadingComponent from "src/components/LoadingComponent.vue";
import CFPPopup from "./components/CFPPopup.vue";
import ProFormaPopup from "./components/ProFormaPopup.vue";
import SelectDialog from "./components/SelectDialog.vue";
import AttachedDocument from "./components/AttachedDocument.vue";
import { useRouter } from "vue-router";

const routeTo = redirect();
const route = useRouter();
const { success, danger } = useNotify();
const { fetchData, submitForm, printReport } = useDVStore();
const { fetchLibrary } = useLibrariesStore();
const currentDate = moment().format("YYYY-MM-01");
const endofMonthDate = moment().format("YYYY-MM-DD");

const $q = useQuasar();

const utility = reactive({
  filter: "",
  brcode: route?.currentRoute?.value?.params?.brcode || null,
  fromDate: currentDate,
  toDate: endofMonthDate,
  loading: false,
});

const options = reactive({
  branch: { main: [], dump: [] },
});

const dialog = reactive({
  show: false,
  type: "",
  action: "",
  modelData: { brcode: "" },
});

const attachmentDialog = reactive({
  show: false,
  data: [],
});

const data = reactive({
  rows: [],
  row_val: {
    dvnumber: "",
    brcode: "",
    type: "",
    vatable: 0,
    fundtrans_dvnum: "",
    fundtrans_brcode: "",
  },
});

//onchange of from and to date to auto set
watch(
  () => [utility.fromDate, utility.toDate],
  ([newFrom, newTo]) => {
    if (newFrom) {
      if (!newTo) {
        utility.toDate = newFrom;
      } else if (moment(newTo).isBefore(moment(newFrom))) {
        utility.toDate = newFrom;
      }
    }

    if (newTo) {
      if (!newFrom) {
        utility.fromDate = newTo;
      } else if (moment(newFrom).isAfter(moment(newTo))) {
        utility.fromDate = newTo;
      }
    }
  }
);

//for select filter
const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.branch["main"] = options.branch["dump"].filter(
      (v) =>
        v["branch_location"].toLocaleLowerCase().indexOf(needle) > -1 ||
        v["branch_code"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const getDetails = async () => {
  utility.loading = true;
  try {
    const res = await fetchLibrary({}, "branches");

    const { data: brData } = res;

    options.branch["main"] = options.branch["dump"] = brData;
  } catch (e) {
    options.branch["main"] = options.branch["dump"] = [];
  }

  utility.loading = false;
};

const getDV = async () => {
  utility.loading = true;

  const formData = {
    brcode: utility.brcode,
    empid: null,
    fromDate: utility.fromDate,
    toDate: utility.toDate,
  };

  try {
    const response = await fetchData(formData, "dv");

    data.rows = response.data;
  } catch (error) {
    data.rows = [];
  }

  utility.loading = false;
};

const print = async () => {
  utility.loading = true;

  const formData = {
    dvnumber: data.row_val?.dvnumber,
    brcode: data.row_val?.brcode,
    vatable: data.row_val?.vatable,
  };

  const print = async (type, payload = formData, filename = type) => {
    try {
      const response = await printReport(payload, type);

      printPopUp(
        `${filename}-#${payload.dvnumber}|${payload.brcode}`,
        response
      );
    } catch (error) {
      console.error(`Failed to print ${type}:`, error);

      if (type === data.row_val?.type) {
        danger(error?.response?.data?.message || "Failed to print DV");
      }
    }
  };
  console.log(data.row_val);

  try {
    await Promise.allSettled([
      print(data.row_val?.type),
      print("dv-detail"),
      print("2307"),
      print(data.row_val?.type, {
        dvnumber: data.row_val?.fundtrans_dvnum,
        brcode: data.row_val?.fundtrans_brcode,
        vatable: data.row_val?.vatable,
      }),
    ]);
  } finally {
    utility.loading = false;
  }

  return;
};

const cancelDV = async () => {
  utility.loading = true;

  const formData = {
    dvnumber: data.row_val?.dvnumber,
    brcode: data.row_val?.brcode,
  };

  try {
    const response = await submitForm(formData, "cancel-dv");

    success(response?.data?.message || "DV has been cancelled.");
    getDV();
  } catch (error) {
    danger(error?.response?.data?.message || "Failed to cancel DV");
  }

  utility.loading = false;
};

const confirmAction = (action, rowValue) => {
  Object.keys(data.row_val).forEach((key) => {
    data.row_val[key] = rowValue[key] || "";
  });

  let title = "this Disbursement Voucher";

  switch (action) {
    case "view":
      title = `view and upload attachments to this DV?`;
      break;
    default:
      title = `${action} this Disbursement Voucher`;
      break;
  }

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${title}?`,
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
        cancelDV();
        break;
      case "edit":
        routeTo.edit_page(data.row_val?.dvnumber, data.row_val?.brcode);
        break;
      case "print":
        print();
        break;
      case "view":
        attachmentDialog.show = true;
        break;
    }
  });
};

watch(
  () => [utility.brcode, utility.fromDate, utility.toDate],
  () => {
    if (utility.brcode) {
      dialog.modelData["brcode"] = utility.brcode;
    }
    getDV();
  }
);

onMounted(() => {
  getDV();
  getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="bal_columns"
      row-key="dvnumber"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[
        10,
        20,
        30,
        40,
        50,
        data?.rows?.length > 50 ? data?.rows.length : 100,
      ]"
      :no-data-label="
        utility.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
        <q-btn
          push
          label="New"
          icon="add"
          color="primary"
          @click="
            () => {
              dialog.show = true;
              dialog.type = 'new-dv';
              dialog.action = routeTo.add_page;
            }
          "
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New DV
          </q-tooltip>
        </q-btn>

        <q-btn-group push class="q-mx-sm">
          <!-- Open Popup for cfp editing -->
          <q-btn
            push
            label="Edit CFP Entries"
            @click="
              () => {
                dialog.show = true;
                dialog.type = 'cfp';
              }
            "
            icon="edit"
          />

          <!-- popup for pro forma entry -->
          <q-btn
            push
            label="Pro Forma Entry (Utilities)"
            @click="
              () => {
                dialog.show = true;
                dialog.type = 'proforma';
              }
            "
            icon="dynamic_feed"
          />
        </q-btn-group>
        <q-space />
        <q-input
          v-model="utility.filter"
          dense
          debounce="300"
          placeholder="Search"
          class="q-mr-sm"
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
                fill-input
                hide-selected
                class="text-h6"
                v-model="utility.brcode"
                use-input
                @filter="filterFn"
                :options="options.branch['main']"
                option-label="branch_location"
                option-value="branch_code"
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
                v-model="utility.fromDate"
                mask="####-##-##"
                placeholder="Date From"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.fromDate" mask="YYYY-MM-DD" />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <!-- Date To -->
              <q-input
                clearable
                dense
                outlined
                v-model="utility.toDate"
                mask="####-##-##"
                placeholder="Date To"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="utility.toDate" mask="YYYY-MM-DD" />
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
            :disable="props.row.cancelled == 1"
            color="black"
            icon="cancel"
            dense
            flat
            @click="confirmAction('cancel', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.cancelled == 1
                  ? "DV Cancelled"
                  : "Cancel Disbursement Voucher"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn
            :disable="props.row.cancelled == 1"
            color="black"
            icon="edit"
            dense
            flat
            @click="confirmAction('edit', props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.cancelled == 1
                  ? "DV Cancelled"
                  : "Edit Disbursement Voucher"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            disable
            color="black"
            icon="upload_file"
            dense
            flat
            @click="confirmAction('view', { ...props.row, type: 'docu' })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Attached Documents
            </q-tooltip>
          </q-btn>
          <q-btn
            color="black"
            icon="print"
            dense
            flat
            @click="confirmAction('print', { ...props.row, type: 'dv' })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Disbursement Voucher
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

    <SelectDialog
      :dialog="dialog"
      :options="{
        data: options.branch['main'],
        props: { optionLabel: 'branch_location', optionValue: 'branch_code' },
        key: 'brcode',
      }"
      v-if="dialog.type == 'new-dv'"
    />
    <CFPPopup :dialog="dialog" v-if="dialog.type == 'cfp'" />
    <ProFormaPopup :dialog="dialog" v-if="dialog.type == 'proforma'" />

    <AttachedDocument :dialog="attachmentDialog" />

    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>
