<script setup>
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { redirect } from './constants/route-names';
import ORForm from './ORForm.vue';
import { reactive } from 'vue';

const { dashboard_page } = redirect();

const details = reactive({
  BrCode: '',
  OrNumber: '',
  OrDate: '',
  CheckNumber: '',
  CheckDate: '',
  BankName: '',
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="green"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="dashboard_page()"
      />
      <PageTitle />
    </div>

    <ORForm :details="details" />
  </PageWrapper>
</template>
