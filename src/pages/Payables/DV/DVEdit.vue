<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORForm from "./DVForm.vue";
import { reactive, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const { dashboard_page } = redirect();
const UniqueId = route.params.UniqueId;

const details = reactive({
  BrCode: "",
  OrNumber: "",
  OrDate: "",
  CheckNumber: "",
  CheckDate: "",
  BankName: "",
  RefDoc: "",
  VAT: 0.12,
  Accounts: [],
});
</script>
<template>
  <PageWrapper>
    <div class="flex justify-between items-center">
      <div class="flex items-center">
        <q-btn
          dense
          flat
          round
          color="green"
          icon="arrow_back"
          class="q-pa-sm q-mr-sm"
          @click="dashboard_page()"
        />
        <PageTitle />
      </div>
    </div>

    <ORForm :details="details" />
  </PageWrapper>
</template>
