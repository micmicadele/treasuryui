<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import PCVForm from "./PCVForm.vue";
import { useQuasar } from "quasar";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { redirect } from "./constants/route-names.js";
import { onMounted, ref, reactive } from "vue";
import { initval, required_fields } from "./constants/intialval";
import { getFirstMissingField } from "src/hooks/requiredField";

const $q = useQuasar();
const bankStore = useBankProfilingStore();
const link = redirect();
const data = reactive({ ...initval });

const validateFields = () => {
  const missingField = getFirstMissingField(required_fields);

  if (missingField) {
    $q.dialog({
      title: "Missing Field",
      message: `The field "${missingField}" is required.`,
    });
    return;
  }
};

const storeBank = async () => {
  validateFields();

  const formData = {
    ...data,
  };

  try {
    const response = await bankStore.storeBank(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
      <PCVForm :data="data" :action="storeBank" label="Save" />
    </div>
  </PageWrapper>
</template>
