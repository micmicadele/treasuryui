<script setup>
import { toRefs, reactive, onMounted, watch } from "vue";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";

const { submitForm, fetchData } = useDVStore();
const { fetchLibrary } = useLibrariesStore();

const props = defineProps({
  formData: {
    type: Object,
    required: true,
  },
});

const { formData } = toRefs(props);

const options = reactive({
  destination_branch: { main: [], dump: [] },
  source_accounts: { main: [], dump: [] },
  destination_accounts: { main: [], dump: [] },
});

const fetchUtilities = async () => {
  const dataToFetch = [{ route: "all-branches", key: "destination_branch" }];

  await dataToFetch.forEach(async (item) => {
    try {
      const res = await fetchLibrary(
        {
          brcode: formData.value.brcode,
        },
        item.route
      );

      const { data } = res;

      options[item.key].main = options[item.key].dump = data;
    } catch (e) {
      options[item.key].main = options[item.key].dump = [];
    }
  });
};

const fetchAccounts = async (val, type) => {
  try {
    const res = await fetchData(
      {
        brcode: val,
      },
      "checking-accounts"
    );

    const { data } = res;

    options[type].main = options[type].dump = data;
  } catch (e) {
    options[type].main = options[type].dump = [];
  }
};

const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    const normalizedNeedle = String(needle).toLowerCase();

    options[type].main = options[type].dump.filter((v) => {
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

watch(
  () => formData.value.fundtrans_brcode,
  (newVal) => {
    if (!newVal) {
      return;
    }

    fetchAccounts(formData.value.fundtrans_brcode, "destination_accounts");
  },
  { immediate: true }
);

watch(
  [
    () => formData.value.fundtrans_account_from,
    () => formData.value.fundtrans_account_to,
  ],
  ([source, dest]) => {
    if (source && dest) {
      formData.value.particulars = `FUND TRANSFER FROM ${source} to ${dest}`;
    }
    return;
  },
  { immediate: true }
);

onMounted(() => {
  fetchUtilities();
  fetchAccounts(formData.value.brcode, "source_accounts");
});
</script>

<template>
  <div
    v-if="formData.is_fundtransfer"
    class="fund-transfer-section q-pa-md q-ma-md"
  >
    <div class="text-subtitle1 text-weight-medium q-mb-sm">
      Fund Transfer Details
    </div>

    <div class="row">
      <!-- Source Account -->
      <q-select
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-4 q-pa-sm"
        v-model="formData.fundtrans_account_from"
        use-input
        :options="options.source_accounts['main']"
        option-label="BankName"
        option-value="BankName"
        emit-value
        map-options
        label="Source Account (From)"
        :null-value="null"
      />

      <!-- Destination Branch -->
      <q-select
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-4 q-pa-sm"
        v-model="formData.fundtrans_brcode"
        use-input
        @filter="
          (val, update, abort) =>
            filterFn(
              val,
              update,
              abort,
              'destination_branch',
              'BrLoc',
              'BrCode'
            )
        "
        :options="options.destination_branch['main']"
        option-label="BrLoc"
        option-value="BrCode"
        emit-value
        map-options
        label="Destination Branch"
        :null-value="null"
      />

      <!-- Destination Account -->
      <q-select
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-4 q-pa-sm"
        v-model="formData.fundtrans_account_to"
        use-input
        :options="options.destination_accounts['main']"
        option-label="BankName"
        option-value="BankName"
        emit-value
        map-options
        label="Destination Account (To)"
        :null-value="null"
      />
    </div>
  </div>
</template>

<style scoped>
.fund-transfer-section {
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  background-color: #fafbfc;
}
</style>
