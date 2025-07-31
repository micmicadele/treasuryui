<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref } from "vue";
const brCode = ref("");
const brName = ref("");
const rfvNumber = ref("");
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-card flat bordered class="q-pa-md q-mb-md">
      <div class="row items-center q-gutter-sm">
        <div class="col-auto">
          <q-select
            dense
            outlined
            label="Branch"
            v-model="brName"
            style="min-width: 400px; font-size: 13px"
          />
        </div>

        <div class="col-auto">
          <q-input
            dense
            outlined
            v-model="brCode"
            label="Branch Code"
            style="width: 80px; font-size: 13px"
          />
        </div>
      </div>

      <div class="row items-center q-gutter-sm q-mt-sm">
        <div class="col-auto">
          <q-input
            dense
            outlined
            v-model="rfvNumber"
            label="RFV Number"
            style="width: 300px; font-size: 13px"
          />
        </div>
      </div>

      <!-- Button row -->
      <div class="row q-gutter-sm q-mt-md">
        <div class="col-auto">
          <q-btn label="EDIT RFV" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="EDIT AL" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT RFV" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT AL" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT RRF" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="UNPOST PCV" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="UNPOST RFV" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="UNPOST AL" color="primary" dense />
        </div>
      </div>
    </q-card>
  </PageWrapper>
</template>
