<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { ref, reactive, onMounted, watch } from "vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import CardContainer from "src/components/CardContainer.vue";
import { account_columns } from "./constants/columns.js";
import { isObject } from "src/hooks/useDataManipulation.js";

const { fetchLibrary } = useLibrariesStore();
const authStore = useAuthStore();

const utils = reactive({
  accounts: [],
  branches: { main: [], dump: [] },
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
});

const getAccountCodes = async () => {
  utils.loading = true;
  const response = await fetchLibrary(
    { brcode: formData.branch_code },
    "accounts"
  );

  utils.accounts = response.data || [];
  acctcodes.value = temp_acctcodes.value;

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

  if (type == "remove") {
    formData.codes = formData.codes.filter((item) => item.acctcode !== code);
    return;
  }

  const exists = formData.codes.find((item) => item.acctcode === code);

  if (exists) {
    return;
  }

  formData.codes.push({ acctcode: code });
  formData.acctcode = "";
  return;
};

const submitForm = async () => {
  utils.loading = true;

  try {
    let dates = {
      start_period: "",
      end_period: "",
    };

    if (isObject(formData.date)) {
      g;
      dates.start_period = formData.date?.from;
      dates.end_period = formData.date?.to;
    } else {
      dates: formData.date;
    }

    const form = {
      branch_code: formData.branch_code,
      codes: formData.codes.map((code) => code?.acctcode),
      date: dates,
    };

    const response = [];

    utils.data = response;
  } catch (e) {
    $q.notify({
      type: "negative",
      message: "Something went wrong, please try again.",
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
        />
      </div>
    </CardContainer>

    <q-table
      v-if="utils.data?.length > 0"
      :dense="$q.screen.lt.md"
      :rows="utils.data"
      :columns="[]"
      row-key=""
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
    </q-table>

    <datalist id="accounts">
      <option
        v-for="accounts in utils.accounts"
        :key="accounts.acctcode"
        :value="String(accounts.acctname ?? 'NOT DEFINED').trim()"
      />
    </datalist>
  </PageWrapper>
</template>
