<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { ref, reactive, onMounted, watch } from "vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import CardContainer from "src/components/CardContainer.vue";
import { isObject } from "src/hooks/useDataManipulation.js";
import { columns } from "./constants/columns.js";
import useADLStore from "src/stores/Receivables/ADL/adl-store.js";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import useFindPayeeStore from "src/stores/Reports/FindPayee/findpayee-store.js";

const { fetchLibrary } = useLibrariesStore();
const authStore = useAuthStore();
const findPayeeStore = useFindPayeeStore();
const dvStore = useDVStore();

const $q = useQuasar();

const utils = reactive({
  payees: [],
  branches: { main: [], dump: [] },
  data: [],
  date: "",
  filter: "",
  loading: false,
});

const formData = reactive({
  branch_code: "",
  payee: "",
  date: "",
});

const getPayee = async () => {
  utils.loading = true;
  const response = await fetchLibrary({ search: formData.payee }, "tax-payers");

  utils.payees = response.data?.tax_payers || [];

  utils.loading = false;
  return;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    utils[type].main = utils[type].dump.filter(
      (v) =>
        v.label.toString().toLocaleLowerCase().indexOf(needle) > -1 ||
        v.value.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const getDetails = async () => {
  utils.loading = true;

  const branches = await authStore.fetchBranchAccess();

  utils.branches.main = utils.branches.dump = branches || [];

  utils.loading = false;
  return;
};

const submitForm = async (type) => {
  utils.loading = true;

  try {
    let dates = {
      start_period: "",
      end_period: "",
    };

    if (isObject(formData.date)) {
      dates.start_period = formData.date?.from;
      dates.end_period = formData.date?.to;
    } else {
      dates.start_period = formData.date;
      dates.end_period = formData.date;
    }

    const form = {
      branch_code: formData.branch_code,
      payee: formData.payee,
      start_period: dates.start_period,
      end_period: dates.end_period,
      type: type,
    };

    if (type == "printing") {
      const response = await findPayeeStore.printData(form);

      window.open(response, `payee-printing`, "status=1,toolbar=1,menubar=1");
    } else {
      const response = await findPayeeStore.extractData(form);

      utils.data = response?.data.data || [];
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${
        e.response?.data?.message || "Something went wrong, please try again."
      }`,
    });
  }

  utils.loading = false;
};

const printDV = async (formData) => {
  utils.loading = true;
  try {
    const printouts = ["dv", "dv-detail", "2307"];

    for (const type of printouts) {
      const res = await dvStore.printReport(formData, type);

      window.open(
        res,
        `${type}-${formData.dvnumber}-${formData.brcode}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${
        e.response?.data?.message || "Something went wrong, please try again"
      }`,
    });
  }

  utils.loading = false;
};

watch(
  () => formData.date,
  async (newVal) => {
    if (!newVal) {
      return;
    }

    if (isObject(formData.date)) {
      utils.date = `${newVal?.from} to ${newVal?.to}`;
      return;
    }

    utils.date = newVal;
  }
);

watch(
  () => formData.payee,
  async (newVal) => {
    if (!newVal) {
      return;
    }

    if (newVal && newVal.length < 3) {
      return;
    }

    await getPayee();
  }
);

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-6 q-pa-md"
          label="Branch"
          outlined
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          option-value="value"
          option-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="utils.branches.main"
          v-model="formData.branch_code"
        >
          <template #prepend>
            <div>
              <q-icon name="apartment" size="32px" class="q-mr-sm" />
              <span class="text-weight-bolder">{{ formData.branch_code }}</span>
            </div>
          </template>
        </q-select>
        <q-input
          class="col-xs-12 col-md-6 q-pa-md"
          outlined
          v-model="utils.date"
          label="Date Period"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="formData.date" range mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div class="row">
        <q-input
          list="payees"
          outlined
          class="col-12 q-pa-md"
          label="Payee"
          v-model="formData.payee"
        >
        </q-input>
      </div>

      <div align="right">
        <q-btn label="Extract" color="primary" @click="submitForm('extract')" />
      </div>
    </CardContainer>

    <q-table
      v-if="utils.data?.length > 0"
      :dense="$q.screen.lt.md"
      :rows="utils.data"
      :columns="columns"
      row-key="dv_number"
      :filter="utils.filter"
      :loading="utils.loading"
      :rows-per-page-options="[
        10,
        20,
        30,
        40,
        50,
        utils.data?.length && utils.data?.length > 50 ? utils.data.length : 100,
      ]"
      :no-data-label="
        utils.loading
          ? 'Loading...'
          : 'Try using filter on the right side of `Search`'
      "
    >
      <template v-slot:top>
        <q-space />

        <q-btn
          icon="print"
          color="primary"
          label="Print"
          @click="submitForm('printing')"
        />
      </template>

      <template v-slot:body-cell-transmit="props">
        <q-td align="center">
          {{ props.row.transmit_date }} <br />
          {{ props.row.transmit_for }}
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="black"
            icon="print"
            dense
            flat
            @click="
              printDV({
                dvnumber: props.row.dv_number,
                brcode: props.row.branch_code,
              })
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print DV
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <datalist id="payees">
      <option
        v-for="payee in utils.payees"
        :key="payee.TIN"
        :value="String(payee.RegName ?? 'NOT DEFINED').trim()"
      />
    </datalist>
  </PageWrapper>

  <LoadingComponent :isSubmitting="utils.loading" />
</template>
