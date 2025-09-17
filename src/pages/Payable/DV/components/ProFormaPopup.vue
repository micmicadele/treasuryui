<script setup>
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { onMounted, reactive, toRefs, watch } from "vue";
import { proforma_columns } from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";

const props = defineProps({
  dialog: Object,
});

const { fetchData, submitForm } = useDVStore();
const { success, danger } = useNotify();
const { fetchLibrary } = useLibrariesStore();
const { dialog } = toRefs(props);
const $q = useQuasar();

const utility = reactive({
  brcode: "",
  datefrom: "",
  dateto: "",
  isEditing: false,
  taxRate: 0.02,
  loading: false,
});

const formData = reactive({
  brcode: "",
  dvnumber: "",
  dvdate: "",
  payee: "",
  tin: "",
  terms: "",
  particulars: "",
  preparedby: "MGP",
  checkedby: "DLP/VLE",
  auditedby: "",
  recommendapp: "RSD",
  approvedby: "MARVIN C. TIMBOL",
  encoded: "",
  edited: "",
  date1: "",
  date2: "",
  certno: "",
});

const data = reactive({
  rows: [],
  branches: {
    main: [],
    dump: [],
  },
  brcode: "",
  entries: [],
});

//for select filter
const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    const normalizedNeedle = String(needle).toLowerCase();

    data[type].main = data[type].dump.filter((v) => {
      const primaryVal = v[key] ? String(v[key]).toLowerCase() : "";
      const secondaryVal =
        secondaryKey && v[secondaryKey]
          ? String(v[secondaryKey]).toLowerCase()
          : "";

      return (
        primaryVal.includes(normalizedNeedle) ||
        (secondaryKey && secondaryVal.includes(normalizedNeedle))
      );
    });
  });
};

const getDetails = async (type) => {
  utility.loading = true;
  try {
    const res = await fetchLibrary({ brcode: utility?.brcode }, type);

    const { data: FetchedData } = res;

    data[type].main = data[type].dump = FetchedData;
  } catch (e) {
    data[type].main = data[type].dump = [];
  }

  utility.loading = false;
};

const fetch = async (type) => {
  if (!utility.brcode || !utility.datefrom || !utility.dateto) {
    danger("Please fill up all required fields.");
    return;
  }

  utility.loading = true;

  try {
    const res = await fetchData(
      {
        brcode: utility.brcode,
        datefrom: utility.datefrom,
        dateto: utility.dateto,
      },
      "proforma"
    );

    const { data: proFormaEntries } = res;

    utility.isEditing = true;
    data.entries = proFormaEntries;
  } catch (e) {
    data.entries = [];
    danger(e?.response?.data?.message || "Error fetching pro-forma details.");
  }

  utility.loading = false;
};

const saveChanges = async () => {
  try {
    if (data.entries.length === 0) {
      danger("No entries to save.");
      return;
    }

    if (
      data.entries.reduce((a, b) => a + b.debit, 0) !==
      data.entries.reduce((a, b) => a + b.credit, 0)
    ) {
      danger("Total Debit and Credit must be equal.");
      return;
    }

    utility.loading = true;
    //save changes

    const response = await submitForm(
      {
        ...formData,
        newEntries: data.entries,
      },
      "save-dv"
    );

    success(response?.data?.message || "DV saved successfully.");
    resetAndCloseForm("reset");
  } catch (e) {
    danger(e?.response?.data?.message || "Error saving DV details.");
  }

  utility.loading = false;
  return;
};

const confirmAction = (params, action) => {
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (action) {
      case "fetch":
        fetch();
        break;
      case "save":
        saveChanges();
        break;
      case "close":
        resetAndCloseForm("close");
        break;
    }
  });
};

watch(
  () => [utility.brcode, utility.datefrom, utility.dateto],
  () => {
    //trigger fetch when all fields are filled
  }
);

const resetAndCloseForm = (type) => {
  utility.brcode = "";
  utility.datefrom = "";
  utility.dateto = "";

  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });
  data.entries = [];

  if (type == "close") {
    utility.isEditing = false;
    dialog.value.show = false;
  }
};

onMounted(() => {
  getDetails("branches");
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="add" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6"
          >Disbursement Voucher Entry Form for Utilities</span
        >
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Find CFP">
          <div class="row q-gutter-md justify-center">
            <q-select
              dense
              outlined
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-5"
              v-model="utility.brcode"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(
                    val,
                    update,
                    abort,
                    'branches',
                    'branch_location',
                    'branch_code'
                  )
              "
              :options="data['branches'].main"
              option-label="branch_location"
              option-value="branch_code"
              emit-value
              map-options
              label="Select Branch"
              :null-value="null"
            />

            <!-- open popup if input or icon is clicked -->
            <q-input
              clearable
              dense
              outlined
              readonly
              class="col-xs-12 col-md-4"
              mask="####-##-##"
              label="Date Period"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="dates[date.option]" mask="YYYY-MM-DD" />
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-btn
              class="col-xs-12 col-md-2"
              icon="search"
              label="Find"
              color="primary"
              @click="confirmAction(null, 'fetch')"
            />
          </div>
        </CardContainer>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Pro-Forma Details">
          <div class="row q-gutter-md justify-center">
            <q-input dense outlined class="col-xs-12 col-md-3" label="Pay To" />
            <q-input
              dense
              outlined
              readonly
              class="col-xs-12 col-md-1"
              label="TIN"
            />
            <q-input
              dense
              outlined
              readonly
              class="col-xs-12 col-md-4"
              label="Particulars"
            />

            <q-input
              dense
              outlined
              readonly
              class="col-xs-12 col-md-1"
              label="W/Tax Rate"
              v-model="utility.taxRate"
            />
            <q-input
              dense
              outlined
              class="col-xs-12 col-md-1"
              label="Certification No."
            />
            <q-input
              dense
              type="number"
              step="any"
              outlined
              readonly
              class="col-xs-12 col-md-1"
              label="Gross Amount"
            />
          </div>
          <q-table
            title="Account Entries"
            :dense="$q.screen.lt.md"
            :rows="data.entries"
            flat
            :columns="proforma_columns"
            row-key="acctcode"
            :loading="utility.loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            no-data-label="No Records available."
            class="q-mt-md q-mb-xl"
            hide-bottom
          >
            <template v-slot:bottom-row>
              <q-tr>
                <q-td colspan="2" class="text-bold text-right">TOTAL: </q-td>

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(data.entries?.reduce((a, b) => a + b.debit, 0))
                  }}</q-td
                >

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      data.entries?.reduce((a, b) => a + b.credit, 0)
                    )
                  }}</q-td
                >
              </q-tr>
            </template>
          </q-table>

          <div class="row">
            <q-input
              dense
              readonly
              outlined
              class="col-xs-12 col-md-3 q-pa-md"
              label="Prepared By"
              v-model="formData.preparedby"
            />
            <q-input
              dense
              readonly
              outlined
              class="col-xs-12 col-md-3 q-pa-md"
              label="Checked By"
              v-model="formData.checkedby"
            />
            <q-input
              dense
              readonly
              outlined
              class="col-xs-12 col-md-3 q-pa-md"
              label="Recommending Approval"
              v-model="formData.recommendapp"
            />
            <q-input
              dense
              readonly
              outlined
              class="col-xs-12 col-md-3 q-pa-md"
              label="Approved By"
              v-model="formData.approvedby"
            />
          </div>

          <div align="right">
            <q-btn
              icon="save"
              label="Save Changes"
              color="primary"
              @click="confirmAction({}, 'save')"
            />
          </div>
        </CardContainer>
      </q-card-section>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="utility.loading" />
</template>
