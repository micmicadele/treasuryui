<script setup>
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { onMounted, reactive, toRefs, watch, ref } from "vue";
import { proforma_columns } from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { printPopUp } from "src/hooks/printUtility";

const props = defineProps({
  dialog: Object,
});

const { fetchData, submitForm, printReport } = useDVStore();
const authStore = useAuthStore();
const { success, danger } = useNotify();
const { fetchLibrary } = useLibrariesStore();
const formattedDate = ref("");
//get user id
const user = authStore.getSessionStorage();
const { dialog } = toRefs(props);
const $q = useQuasar();

const utility = reactive({
  brcode: "",
  datefrom: "",
  dateto: "",
  date: "",
  supplier: "",
  type: "COMMUNICATION",
  var: "",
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
  gross: 0,
  particulars: "",
  preparedby: "",
  checkedby: "",
  auditedby: "",
  recommendapp: "",
  approvedby: "",
  encoded: user?.EmpId,
  edited: user?.EmpId,
  date1: "",
  date2: "",
  certno: "",
});

const data = reactive({
  brcode: "",
  branches: {
    main: [],
    dump: [],
  },
  suppliers: {
    main: [],
    dump: [],
  },
  var: {
    main: [],
    dump: [],
  },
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

const getUtilities = async (type) => {
  utility.loading = true;
  try {
    const res = await fetchData(
      {
        brcode: utility.brcode,
        datefrom: utility.datefrom,
        dateto: utility.dateto,
        supplier: utility.supplier,
        type: utility.type,
      },
      type
    );

    const { data: FetchedData } = res;

    data[type].main = data[type].dump = FetchedData;
  } catch (e) {
    data[type].main = data[type].dump = [];
  }

  utility.loading = false;
};

const fetchCFPDetails = async () => {
  if (formData.certno.trim() === "") {
    formData.gross = 0;
    computeAmounts();
    return;
  }

  utility.loading = true;

  try {
    const response = await fetchData(
      {
        brcode: utility.brcode,
        certno: formData.certno,
      },
      "util-fetch-cfp"
    );

    //get amount
    const { certamount } = response?.data;

    formData.gross = certamount;
    computeAmounts();
    //
  } catch (e) {
    danger(
      e?.response?.data?.message ||
        "Something went wrong while fetching CFP details."
    );
  }

  utility.loading = false;
  return;
};

//watch taxRate and gross if they change
watch(
  () => [utility.taxRate, formData.gross],
  ([newTaxRate, newGross], [oldTaxRate, oldGross]) => {
    if (
      newTaxRate != oldTaxRate ||
      (newGross != oldGross && data.entries.length > 0)
    ) {
      computeAmounts();
    }
  }
);

//run computation
const computeAmounts = () => {
  var tax = formData.gross / 1.12;
  var input_tax = formData.gross - tax;
  var with_tax = tax * (utility.taxRate || 0);

  // 1. Input Tax (Debit)
  let entry1 = data.entries.find((e) => e.acctcode === "100 500-01");
  if (entry1) {
    entry1.debit = input_tax;
  }

  // 2. VAT (Credit)
  let entry2 = data.entries.find((e) => e.acctcode === "200 500-04");
  if (entry2) {
    entry2.credit = with_tax;
  } else {
    with_tax = 0;
  }

  // 3. Gross (Credit)
  let entry3 = data.entries.find((e) => e.acctcode === "200 100");
  if (entry3) {
    entry3.credit = formData.gross - with_tax;
  }

  // 4. Other Debit Accounts (only if they exist)
  data.entries
    .filter(
      (entry) =>
        !["100 500-01", "200 500-04", "200 100"].includes(entry.acctcode)
    )
    .forEach((entry) => {
      // only update if it has a debit property
      if ("debit" in entry) {
        entry.debit = formData.gross - input_tax;
      }
    });
};

const fetch = async (type) => {
  if (
    !utility.brcode ||
    !utility.datefrom ||
    !utility.dateto ||
    !utility.supplier ||
    !utility.var
  ) {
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
        supplier: utility.supplier,
        var: utility.var,
        type: utility.type,
      },
      type
    );

    const { data: proFormaEntries } = res;

    utility.isEditing = true;
    //map pro forma entries and add debit credit 0
    data.entries = proFormaEntries.entries.map((entry) => ({
      ...entry,
      debit: 0,
      credit: 0,
    }));

    Object.keys(proFormaEntries.signatories).forEach((key) => {
      if (formData.hasOwnProperty(key)) {
        formData[key] = proFormaEntries.signatories[key];
      }
    });

    Object.keys(proFormaEntries.formData).forEach((key) => {
      if (formData.hasOwnProperty(key)) {
        formData[key] = proFormaEntries.formData[key];
      }
    });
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
      data.entries.reduce((a, b) => parseFloat(a) + parseFloat(b.debit), 0) !==
      data.entries.reduce((a, b) => parseFloat(a) + parseFloat(b.credit), 0)
    ) {
      danger("Total Debit and Credit must be equal.");
      return;
    }

    //check if debit or credit = 0

    if (
      data.entries.some(
        (entry) =>
          (entry.debit === 0 && entry.credit === 0) ||
          entry.debit < 0 ||
          entry.credit < 0
      )
    ) {
      danger("Debit and Credit amounts must be greater than zero.");
      return;
    }

    utility.loading = true;
    //save changes

    const response = await submitForm(
      {
        ...formData,
        brcode: utility.brcode,
        date1: utility.datefrom,
        date2: utility.dateto,
        terms: "",
        entries: data.entries,
      },
      "save-util-dv"
    );

    success(response?.data?.message || "DV saved successfully.");
    //print
    await print(response?.data?.dvnumber, utility.brcode);

    resetAndCloseForm("reset");
  } catch (e) {
    danger(e?.response?.data?.message || "Error saving DV details.");
  }

  utility.loading = false;
  return;
};

const print = async (dvNumber, BrCode) => {
  const dataToPass = {
    dvnumber: dvNumber,
    brcode: BrCode,
  };

  try {
    const response = await printReport(dataToPass, "dv");

    printPopUp(`dv-#${dataToPass.dvnumber}|${dataToPass.brcode}`, response);
  } catch (error) {
    console.log(error);
    danger(`${error?.response?.data?.message || "Failed to print DV"}`);
  }

  return;
};

const confirmAction = (params, action) => {
  if (action == "close") {
    resetAndCloseForm("close");
    return;
  }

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
        fetch("util-proforma-entries");
        break;
      case "save":
        saveChanges();
        break;
    }
  });
};

watch(
  () => [
    utility.brcode,
    utility.datefrom,
    utility.dateto,
    utility.supplier,
    utility.var,
  ],
  ([newBrcode, newDateFrom, newDateTo, newSupplier, newVar]) => {
    //reset form and entries if var changes, same with supplier but var also resets and if dates or brcode changes clear supplier var and form

    if (newBrcode != utility.brcode) {
      utility.supplier = "";
      utility.var = "";
      data.var.main = data.var.dump = [];
      data.suppliers.main = data.suppliers.dump = [];
    }

    Object.keys(formData).forEach((key) => {
      formData[key] = "";
    });
    data.entries = [];

    if (newBrcode && newDateFrom && newDateTo && !newSupplier) {
      getUtilities("suppliers");
      utility.var = "";
      data.var.main = data.var.dump = [];
    }

    if (newBrcode && newDateFrom && newDateTo && newSupplier) {
      getUtilities("var");
    }
  }
);

const resetAndCloseForm = (type) => {
  utility.brcode = "";
  utility.datefrom = "";
  utility.dateto = "";
  utility.supplier = "";
  utility.var = "";
  utility.date = "";
  formattedDate.value = "";

  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });

  data.entries = [];

  if (type == "close") {
    dialog.value.show = false;
  }
};

watch(
  () => utility.date,
  (newVal, oldVal) => {
    if (newVal != "") {
      //if range
      if (typeof newVal === "object") {
        formattedDate.value = newVal.from + " - " + newVal.to;

        utility.datefrom = newVal.from;
        utility.dateto = newVal.to;
        return;
      }

      //non obj
      formattedDate.value = newVal;
      utility.datefrom = newVal;
      utility.dateto = newVal;
    }
  }
);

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
              class="col-xs-12 col-md-3"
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
              class="col-xs-12 col-md-3"
              v-model="formattedDate"
              label="Date Period"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="utility.date" mask="YYYY-MM-DD" range>
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>

            <q-select
              dense
              outlined
              :disable="data.suppliers.main.length === 0"
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-2"
              v-model="utility.supplier"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(val, update, abort, 'suppliers', 'supplier', 'tin')
              "
              :options="data['suppliers'].main"
              option-label="supplier"
              option-value="supplier"
              emit-value
              map-options
              label="Select Supplier"
              :null-value="null"
            />

            <q-select
              dense
              :disable="data.var.main.length === 0"
              outlined
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-2"
              v-model="utility.var"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(val, update, abort, 'var', 'remarks', null)
              "
              :options="data['var'].main"
              option-label="remarks"
              option-value="remarks"
              emit-value
              map-options
              label="Select Var"
              :null-value="null"
            />

            <q-btn
              class="col-xs-12 col-md-1"
              icon="search"
              label="Find"
              color="primary"
              @click="confirmAction(null, 'fetch')"
            />
          </div>
        </CardContainer>
      </q-card-section>

      <q-card-section class="q-pt-none" v-if="data.entries.length > 0">
        <CardContainer title="Pro-Forma Details">
          <div class="row q-gutter-md justify-center">
            <q-input
              dense
              outlined
              class="col-xs-12 col-md-2"
              label="Pay To"
              v-model="formData.payee"
            />
            <q-input
              dense
              outlined
              readonly
              class="col-xs-12 col-md-1"
              v-model="formData.tin"
              label="TIN"
            />
            <q-input
              dense
              outlined
              readonly
              v-model="formData.particulars"
              class="col-xs-12 col-md-3"
              label="Particulars"
            />

            <q-input
              dense
              outlined
              class="col-xs-12 col-md-1"
              label="W/Tax Rate"
              v-model="utility.taxRate"
            />
            <q-input
              dense
              outlined
              class="col-xs-12 col-md-2"
              label="Certification No."
              v-model="formData.certno"
              @blur="fetchCFPDetails()"
            >
              <template v-slot:append>
                <q-btn
                  icon="search"
                  dense
                  color="primary"
                  name="search"
                  class="cursor-pointer"
                  @click="fetchCFPDetails()"
                />
              </template>
            </q-input>
            <q-input
              dense
              type="number"
              step="any"
              outlined
              class="col-xs-12 col-md-2"
              label="Gross Amount"
              v-model="formData.gross"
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
                    formatNumber(
                      data.entries?.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.debit),
                        0
                      )
                    )
                  }}</q-td
                >

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      data.entries?.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.credit),
                        0
                      )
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
