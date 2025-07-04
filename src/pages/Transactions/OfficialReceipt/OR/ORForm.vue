<script setup>
import CardContainer from 'src/components/CardContainer.vue';
import { toRefs } from 'vue';
import { reactive } from 'vue';
import { form_columns } from './constants/columns';

const props = defineProps({
  details: {
    type: Object,
    required: true,
  },
});

const { details } = toRefs(props);
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Branch"
          outlined
          :options="['Branch 1', 'Branch 2', 'Branch 3']"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="OR Number"
          outlined
          v-model="details.OrNumber"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          type="date"
          label="OR Date"
          outlined
          readonly
        />
      </div>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Reference Doc"
          outlined
          :options="['OTHERS', 'CONTRACT']"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Reference Number"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Client Name"
          outlined
        />
      </div>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Check Amount"
          outlined
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Check Number"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Bank Name"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          readonly
        />
        <q-input class="col-xs-12 col-md-1 q-pa-sm" label="VAT" outlined />
      </div>

      <div class="row">
        <q-select
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Code"
          outlined
          :options="['OTHERS', 'CONTRACT']"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Account Name"
          outlined
          readonly
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Debit"
          outlined
          readonly
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Credit"
          outlined
          readonly
        />
        <q-btn
          class="col-xs-12 col-md-1 q-pa-sm"
          color="green"
          icon="add"
          flat
          @click="details.BrCode = ''"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Account
          </q-tooltip>
        </q-btn>
      </div>

      <q-separator />

      <q-table
        flat
        :dense="$q.screen.lt.md"
        :rows="[]"
        :columns="form_columns"
        row-key="accountcode"
        no-data-label="No Accounting Entries"
        :loading="false"
        :rows-per-page-options="[0]"
      />

      <div align="right">
        <q-btn class="q-pa-sm" type="submit" color="green" label="Save" />
      </div>
    </q-form>
  </CardContainer>
</template>
