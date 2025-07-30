<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORForm from "./ORForm.vue";
import moment from "moment";
import { reactive, ref } from "vue";

const iconColor = ref("red");

const { dashboard_page } = redirect();

const details = reactive({
  BrCode: "",
  OrNumber: "",
  OrDate: moment().format("YYYY-MM-DD"),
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
      <div class="flex items-center">
        <div class="icon-wrapper">
          <q-icon
            class="breathing-icon"
            size="48px"
            :color="iconColor"
            name="circle"
          />
        </div>
      </div>
    </div>

    <ORForm :details="details" />
  </PageWrapper>
</template>

<style scoped>
@keyframes breathe {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.4);
  }
}

.icon-wrapper {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 4px;
  border: 1px solid black;
  border-radius: 50%;
  width: fit-content;
  height: fit-content;
}

.breathing-icon {
  animation: breathe 3s ease-in-out infinite;
  display: inline-block;
}
</style>
