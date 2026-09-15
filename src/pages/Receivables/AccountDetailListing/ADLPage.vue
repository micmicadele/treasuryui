<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { ref, reactive, onMounted, watch } from "vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import useADLStore from "src/stores/Receivables/ADL/adl-store.js";
import CardContainer from "src/components/CardContainer.vue";
import {
  account_columns,
  data_columns,
  detail_columns,
} from "./constants/columns.js";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { isObject } from "src/hooks/useDataManipulation.js";

const { fetchLibrary } = useLibrariesStore();
const authStore = useAuthStore();
const adlStore = useADLStore();
const $q = useQuasar();

const utils = reactive({
  accounts: [],
  branches: { main: [], dump: [] },
  expanded: [],
  data: [],
  date: "",
  filter: "",
  loading: false,
});

const formData = reactive({
  branch_code: "",
  codes: [],
  acctcode: "",
  date: "",
  type: "extract",
});

const getAccountCodes = async () => {
  utils.loading = true;
  const response = await fetchLibrary(
    { brcode: formData.branch_code },
    "accounts"
  );

  utils.accounts = response.data || [];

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

const manipulateEntry = (code, type) => {
  if (code == "") {
    return;
  }

  let acct = code;

  if (type == "remove") {
    formData.codes = formData.codes.filter((item) => item.acctcode !== acct);
    return;
  }

  //check code of entry
  const accountdetails = utils.accounts.find((item) => item.acctname == acct);

  if (accountdetails) {
    acct = accountdetails.acctcode;
  }

  const exists = formData.codes.find((item) => item.acctcode === acct);

  if (exists) {
    return;
  }

  formData.codes.push({ acctcode: acct });
  formData.acctcode = "";
  return;
};

const submitForm = async (type) => {
  utils.loading = true;
  formData.type = type;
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
      codes: formData.codes.map((code) => code?.acctcode),
      date: dates,
      type: formData.type,
    };
    if (formData.type == "printing") {
      const response = await adlStore.printData(form);

      window.open(response, `adl-printing`, "status=1,toolbar=1,menubar=1");
    } else {
      const response = await adlStore.extractData(form);

      utils.data = response?.data;
    }
  } catch (e) {
    console.log(e);
    $q.notify({
      type: "negative",
      message: `${
        e?.response?.data?.message || "Something went wrong, please try again."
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
  () => formData.branch_code,
  async (newVal) => {
    if (!newVal) {
      return;
    }

    await getAccountCodes();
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
          list="accounts"
          outlined
          class="col-12 q-pa-md"
          label="Account"
          @keyup.enter="manipulateEntry(formData.acctcode, 'add')"
          v-model="formData.acctcode"
        >
          <template #append>
            <q-btn
              icon="add"
              label="Add"
              color="primary"
              @click="manipulateEntry(formData.acctcode, 'add')"
            />
          </template>
        </q-input>
      </div>

      <q-table
        class="q-ma-md"
        :dense="$q.screen.lt.md"
        :rows="formData.codes"
        :columns="account_columns"
        :no-data-label="'Please add an account to extract'"
        hide-title
        hide-pagination
      >
        <template v-slot:body-cell-action="props">
          <q-td align="right">
            <q-btn
              flat
              dense
              icon="remove"
              color="primary"
              @click="manipulateEntry(props.row.acctcode, 'remove')"
            />
          </q-td>
        </template>
      </q-table>

      <div align="right">
        <q-btn
          :disable="formData.codes?.length == 0"
          label="Extract"
          color="primary"
          @click="submitForm('extract')"
        />
      </div>
    </CardContainer>

    <q-table
      v-if="utils.data?.length > 0"
      :rows="utils.data"
      :columns="data_columns"
      row-key="code"
      :filter="utils.filter"
      :loading="utils.loading"
      hide-pagination
      :rows-per-page-options="[0]"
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

      <!-- Expand button -->
      <template v-slot:body="props">
        <!-- Main row -->
        <q-tr :props="props">
          <q-td auto-width>
            <q-btn
              size="sm"
              color="primary"
              round
              dense
              flat
              :icon="props.expand ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
              @click="props.expand = !props.expand"
            />
          </q-td>

          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.value }}
          </q-td>
        </q-tr>

        <!-- Expanded row -->
        <q-tr v-show="props.expand" :props="props">
          <q-td colspan="100%">
            <div class="q-pa-md">
              <q-table
                flat
                bordered
                dense
                :rows="props.row.data"
                :columns="detail_columns"
                row-key="date"
                hide-pagination
                :rows-per-page-options="[0]"
              />
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>

    <datalist id="accounts">
      <option
        v-for="accounts in utils.accounts"
        :key="accounts.acctcode"
        :value="String(accounts.acctname ?? 'NOT DEFINED').trim()"
      />
    </datalist>
  </PageWrapper>

  <LoadingComponent :isSubmitting="utils.loading" />
</template>
