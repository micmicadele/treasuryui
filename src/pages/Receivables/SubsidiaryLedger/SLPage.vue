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
  data: [],
  date: "",
  filter: "",
  loading: false,
});

const formData = reactive({
  UserID: "",
  contract_number: "",
  request_type: "extract",
});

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
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <p>Please indicate contract number.</p>
        <q-input
          class="col-12 q-pa-md"
          outlined
          v-model="formData.contract_number"
          label="Contract Number"
          @keyup.enter="console.log('')"
        >
          <template v-slot:append>
            <q-btn dense color="primary" icon="search" />
          </template>
        </q-input>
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
  </PageWrapper>
</template>
