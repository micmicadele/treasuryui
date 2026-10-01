<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { ref, reactive, onMounted, watch } from "vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import useSLStore from "src/stores/Receivables/SL/sl-store.js";
import CardContainer from "src/components/CardContainer.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { isObject } from "src/hooks/useDataManipulation.js";

const authStore = useAuthStore();
const slStore = useSLStore();
const $q = useQuasar();

const utils = reactive({
  loading: false,
});

const formData = reactive({
  contract_number: "",
});

const submitForm = async () => {
  utils.loading = true;

  try {
    const form = {
      ...formData,
    };

    const response = await slStore.printData(form);

    window.open(
      response,
      `subsidiary-ledger-printing`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (err) {
    $q.notify({
      type: "negative",
      message: `${
        err?.response?.data?.message ||
        "Something went wrong, try a different contract # and try again."
      }`,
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
          @keyup.enter="submitForm()"
        >
          <template v-slot:append>
            <q-btn
              color="primary"
              icon="search"
              label="Find"
              @click="submitForm()"
            />
          </template>
        </q-input>
      </div>
    </CardContainer>
  </PageWrapper>

  <LoadingComponent :isSubmitting="utils.loading" />
</template>
