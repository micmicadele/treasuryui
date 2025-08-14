<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { redirect } from "./constants/bank-list-routes";
import { onMounted, ref, reactive } from "vue";

import ListForm from "./ListForm.vue";

const $q = useQuasar();
const bankStore = useBankProfilingStore();
const link = redirect();
const bank_id = link.getParams();

const bankInitialValue = {
  bankname: "",
  bankinitial: "",
};

const bank = reactive(bankInitialValue);

const updateBank = async () => {
  const formData = {
    ...bank,
  };
  try {
    const response = await bankStore.updateBank(formData, bank_id);
    if (response.status === 200) {
      $q.notify({
        type: "positive",
        message: `${response.data.message}`,
      });
      link.dashboard_page();
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

onMounted(async () => {
  const response = await bankStore.getBank(bank_id);
  Object.assign(bank, response);
});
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
    </div>
    <ListForm :bank="bank" :action="updateBank" label="Save" />
  </PageWrapper>
</template>
