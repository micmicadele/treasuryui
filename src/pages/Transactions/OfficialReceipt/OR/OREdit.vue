<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORForm from "./ORForm.vue";
import { reactive } from "vue";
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
      <div class="flex items-center">
        <p class="q-gutter-md q-pa-md flex items-center">
          <q-icon
            class="q-px-md q-mb-md"
            size="48px"
            color="red"
            name="signal_wifi_bad"
          />
          <q-icon
            class="q-px-md q-mb-md"
            size="48px"
            color="amber"
            name="signal_wifi_4_bar"
          />
          <q-icon
            class="q-px-md q-mb-md"
            size="48px"
            color="green"
            name="signal_wifi_4_bar"
          />
        </p>
      </div>
    </div>

    <ORForm :details="details" />
  </PageWrapper>
</template>
