<script setup>
import moment from "moment";
import { computed, onMounted, reactive, ref } from "vue";
import { useQuasar } from "quasar";
import { useRoute, useRouter } from "vue-router";
import CardContainer from "src/components/CardContainer.vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { useNotify } from "src/hooks/useNotify";
import { formatNumber } from "src/hooks/useDataManipulation";
import { useSIDRMonitoringStore } from "src/stores/Payables/sidr-monitoring-store";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const notify = useNotify();
const { fetchLibrary } = useLibrariesStore();
const sidrStore = useSIDRMonitoringStore();
const formRef = ref(null);
const loading = ref(false);

// Starting values for a new SIDR form.
const emptyForm = () => ({
  brcode: null,
  transnum: "",
  entrydate: moment().format("YYYY-MM-DD"),
  transdate: moment().format("YYYY-MM-DD"),
  referencedoc: "",
  referencenum: "",
  supplier: "",
  tin: "",
  amount: "",
  potype: "",
  ponumber: "",
  jonumber: "",
  particulars: "",
});

const form = reactive(emptyForm());

const options = reactive({
  branches: [],
  taxpayers: { main: [], dump: [] },
  poNumbers: [],
  joNumbers: [],
});

const referenceTypes = ["Sales Invoice", "Charge Invoice", "Delivery Receipt"];

const poTypes = [
  { label: "GASOLINE", value: "RPGAS" },
  { label: "REPAIRS AND MAINTENANCE", value: "RPRM" },
  { label: "MATERIALS AND SUPPLIES", value: "RPMS" },
  { label: "TOOLS OR EQUIPMENT", value: "RPTE" },
  { label: "OTHERS", value: "RPOTS" },
];

const isEdit = computed(() => !!route.params.transnum);

// Show branch name, but save only the branch code.
const selectedBranch = computed(() => {
  const branch = options.branches.find(
    (item) =>
      String(item.branch_code ?? "").trim() === String(form.brcode ?? "").trim()
  );

  if (!branch) {
    return String(form.brcode ?? "").trim();
  }

  return `${branch.branch_location} (${branch.branch_code})`;
});

// Go back to the SIDR dashboard.
const dashboardRoute = () => {
  router.push({ name: "treasury-route-sidr-monitoring-dashboard" });
};

// Keep one copy of each branch.
const normalizeBranches = (branches = []) => {
  const branchMap = new Map();

  branches.forEach((branch) => {
    const code = String(branch.branch_code ?? "").trim();

    if (code && !branchMap.has(code)) {
      branchMap.set(code, branch);
    }
  });

  return Array.from(branchMap.values());
};

// Filter dropdown choices while the user types.
const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const normalizedNeedle = String(val || "").toLowerCase();

    options[type].main = options[type].dump.filter((item) => {
      const primaryVal = item[key] ? String(item[key]).toLowerCase() : "";
      const secondaryVal =
        secondaryKey && item[secondaryKey]
          ? String(item[secondaryKey]).toLowerCase()
          : "";

      return (
        primaryVal.includes(normalizedNeedle) ||
        (secondaryKey && secondaryVal.includes(normalizedNeedle))
      );
    });
  });
};

// Put existing SIDR data into the edit form.
const fillForm = (entry = {}) => {
  Object.assign(form, {
    brcode: String(entry.brcode ?? "").trim() || null,
    transnum: String(entry.transnum ?? "").trim(),
    entrydate: entry.entrydate
      ? moment(entry.entrydate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD"),
    transdate: entry.transdate
      ? moment(entry.transdate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD"),
    referencedoc: String(entry.referencedoc ?? "").trim(),
    referencenum: String(entry.referencenum ?? "").trim(),
    supplier: String(entry.supplier ?? "").trim(),
    tin: String(entry.tin ?? "").trim(),
    amount:
      entry.amount !== null && entry.amount !== undefined && entry.amount !== ""
        ? formatNumber(entry.amount)
        : "",
    potype: String(entry.potype ?? "").trim(),
    ponumber: String(entry.ponumber ?? "").trim(),
    jonumber: String(entry.jonumber ?? "").trim(),
    particulars: String(entry.particulars ?? "").trim(),
  });
};

// Load P.O choices after branch and type are selected.
const loadPoNumbers = async ({ keepValue = false } = {}) => {
  const selectedPoNumber = form.ponumber;
  form.ponumber = "";
  options.poNumbers = [];

  if (!form.brcode || !form.potype) {
    return;
  }

  try {
    options.poNumbers = await sidrStore.fetchPoNumbers({
      brcode: form.brcode,
      potype: form.potype,
    });

    if (keepValue) {
      form.ponumber = selectedPoNumber;
    }
  } catch (error) {
    notify.showNotify("negative", "Unable to load P.O numbers.");
  }
};

// Load J.O choices for the selected branch.
const loadJoNumbers = async ({ keepValue = false } = {}) => {
  const selectedJoNumber = form.jonumber;
  form.jonumber = "";
  options.joNumbers = [];

  if (!form.brcode) {
    return;
  }

  try {
    options.joNumbers = await sidrStore.fetchJoNumbers({ brcode: form.brcode });

    if (keepValue) {
      form.jonumber = selectedJoNumber;
    }
  } catch (error) {
    notify.showNotify("negative", "Unable to load J.O numbers.");
  }
};

// Fill in the TIN when a supplier is chosen.
const syncSupplier = () => {
  if (!form.supplier) {
    form.tin = "";
    return;
  }

  const selected = options.taxpayers.main.find(
    (item) =>
      String(item.RegName ?? "").trim() === String(form.supplier ?? "").trim()
  );

  form.tin = selected ? selected.TIN : "";
};

// Clean up the amount before saving.
const formatAmount = () => {
  if (form.amount === null || form.amount === undefined || form.amount === "") {
    form.amount = "";
    return;
  }

  form.amount = formatNumber(form.amount);
};

// Save the SIDR form and tell the API what action happened.
const saveEntry = async () => {
  const valid = await formRef.value?.validate();

  if (!valid) {
    return;
  }

  $q.dialog({
    title: "Confirm Action",
    message: "Are you sure you want to save this SI/DR entry?",
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(async () => {
    loading.value = true;

    try {
      const response = await sidrStore.saveEntry(
        {
          transnum: form.transnum,
          brcode: form.brcode,
          transdate: form.transdate,
          referencedoc: form.referencedoc,
          referencenum: form.referencenum,
          supplier: form.supplier,
          tin: form.tin,
          amount: form.amount,
          potype: form.potype,
          ponumber: form.ponumber,
          jonumber: form.jonumber,
          particulars: form.particulars,
        },
        sidrStore.createHistory(isEdit.value ? "edit" : "add", {
          brcode: form.brcode,
          transnum: form.transnum,
          referencenum: form.referencenum,
          referencedoc: form.referencedoc,
        })
      );

      notify.showNotify("positive", response.message);
      dashboardRoute();
    } catch (error) {
      notify.showNotify(
        "negative",
        error?.response?.data?.message || "Unable to save SI/DR entry."
      );
    } finally {
      loading.value = false;
    }
  });
};

// Load dropdown data, and load the SIDR row when editing.
const loadInitialData = async () => {
  loading.value = true;

  try {
    const [branchResponse, taxpayerResponse] = await Promise.all([
      fetchLibrary({}, "branches"),
      fetchLibrary({}, "taxpayers"),
    ]);
    const branches = normalizeBranches(branchResponse.data);
    options.branches = branches;
    options.taxpayers.main = taxpayerResponse.data;
    options.taxpayers.dump = taxpayerResponse.data;
    form.brcode = String(route.params.brcode ?? "").trim() || null;

    if (!isEdit.value) {
      await loadJoNumbers();
      return;
    }

    const entry = await sidrStore.fetchEntry({
      brcode: route.params.brcode,
      transnum: route.params.transnum,
    });

    fillForm(entry);
    await Promise.all([
      loadJoNumbers({ keepValue: true }),
      form.potype ? loadPoNumbers({ keepValue: true }) : null,
    ]);
  } catch (error) {
    notify.showNotify(
      "negative",
      error?.response?.data?.message || "Unable to load SI/DR form data."
    );
  } finally {
    loading.value = false;
  }
};

onMounted(loadInitialData);
</script>

<template>
  <PageWrapper>
    <div class="flex q-mb-md">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="dashboardRoute"
      />
      <PageTitle />
    </div>

    <q-form ref="formRef" @submit.prevent="saveEntry">
      <CardContainer>
        <div class="row">
          <q-input
            :model-value="selectedBranch"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            readonly
            label="Branch"
          />

          <q-input
            v-model="form.entrydate"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            readonly
            label="Entry Date"
          />

          <q-input
            v-model="form.transnum"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            readonly
            label="Transaction No."
            placeholder="New"
          />

          <q-input
            v-model="form.transdate"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            mask="####-##-##"
            label="SI/DR Date"
            :rules="[(val) => !!val || 'SI/DR Date is required']"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.transdate" mask="YYYY-MM-DD" />
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-select
            v-model="form.referencedoc"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            :options="referenceTypes"
            label="Reference Type"
            :rules="[(val) => !!val || 'Reference Type is required']"
          />

          <q-input
            v-model.trim="form.referencenum"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            label="Reference Number"
            :rules="[(val) => !!val || 'Reference Number is required']"
          />
        </div>

        <div class="row">
          <q-select
            v-model="form.supplier"
            outlined
            clearable
            fill-input
            hide-selected
            class="col-xs-12 col-md-4 q-pa-md"
            use-input
            @filter="
              (val, update, abort) =>
                filterFn(val, update, abort, 'taxpayers', 'RegName', 'TIN')
            "
            :options="options.taxpayers['main']"
            option-label="RegName"
            option-value="RegName"
            emit-value
            map-options
            label="Supplier"
            :null-value="null"
            @update:model-value="syncSupplier"
            :rules="[(val) => !!val || 'Supplier is required']"
          />

          <q-input
            v-model="form.tin"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            readonly
            label="TIN"
            :rules="[(val) => !!val || 'TIN is required']"
          />

          <q-input
            v-model="form.amount"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            type="number"
            min="0.01"
            step="0.01"
            label="Amount"
            @blur="formatAmount"
            :rules="[
              (val) => !!val || 'Amount is required',
              (val) => Number(val) > 0 || 'Amount must be greater than zero',
            ]"
          />
        </div>

        <div class="row">
          <q-select
            v-model="form.potype"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            clearable
            emit-value
            map-options
            :options="poTypes"
            label="PO Type"
            @update:model-value="loadPoNumbers"
          />

          <q-select
            v-model="form.ponumber"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            clearable
            use-input
            fill-input
            hide-selected
            :options="options.poNumbers"
            option-label="ponumber"
            option-value="ponumber"
            emit-value
            map-options
            label="P.O Number"
          />

          <q-select
            v-model="form.jonumber"
            class="col-xs-12 col-md-4 q-pa-md"
            outlined
            clearable
            use-input
            fill-input
            hide-selected
            :options="options.joNumbers"
            option-label="jonumber"
            option-value="jonumber"
            emit-value
            map-options
            label="J.O Number"
          />
        </div>

        <div class="row">
          <q-input
            v-model.trim="form.particulars"
            class="col-xs-12 q-pa-md"
            outlined
            autogrow
            label="Particulars"
            :rules="[(val) => !!val || 'Particulars is required']"
          />
        </div>
      </CardContainer>

      <div align="right">
        <q-btn
          color="primary"
          icon="save"
          label="Save"
          :loading="loading"
          type="submit"
        />
      </div>
    </q-form>

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
