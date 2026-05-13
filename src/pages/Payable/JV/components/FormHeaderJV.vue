<script setup>
import { toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  formdata: {
    type: Object,
    required: true,
    default: () => ({
      jvNo: "",
      bookEntryDate: "",
      datePrepared: "",
      particulars: "",
      referenceNumber: "",
      referenceDocument: "",
      supplier: "",
      dvNumber: "",
      branch: "",
      amount: "0",
      bank: "",
      checkNo: "",
      previousJV: "",
    }),
  },
});

const { formdata } = toRefs(props);
</script>

<template>
  <CardContainer title="JOURNAL VOUCHER ENTRY FORM - NEW RECORD">
    <div class="row q-pt-sm">
      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="JV No."
        v-model="formdata.jvNo"
      >
        <template v-slot:prepend>
          <q-icon name="tag" />
        </template>
      </q-input>

      <q-input
        outlinedS
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Book Entry Date"
        v-model="formdata.bookEntryDate"
      >
        <template v-slot:prepend>
          <q-icon name="event" />
        </template>

        <template v-slot:append>
          <q-icon name="calendar_month" class="cursor-pointer">
            <q-popup-proxy cover transition-show="scale">
              <q-date v-model="formdata.bookEntryDate" mask="YYYY-MM-DD" />
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Date Prepared"
        v-model="formdata.datePrepared"
      >
        <template v-slot:prepend>
          <q-icon name="edit_calendar" />
        </template>

        <template v-slot:append>
          <q-icon name="calendar_month" class="cursor-pointer">
            <q-popup-proxy cover transition-show="scale">
              <q-date v-model="formdata.datePrepared" mask="YYYY-MM-DD" />
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Reference Number"
        v-model="formdata.referenceNumber"
      >
        <template v-slot:prepend>
          <q-icon name="numbers" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Reference Document"
        v-model="formdata.referenceDocument"
      >
        <template v-slot:prepend>
          <q-icon name="article" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Supplier"
        v-model="formdata.supplier"
      >
        <template v-slot:prepend>
          <q-icon name="store" />
        </template>
      </q-input>

      <q-input
        outlined
        type="textarea"
        autogrow
        class="col-12 q-px-sm q-pb-md"
        label="Particulars"
        v-model="formdata.particulars"
      >
        <template v-slot:prepend>
          <q-icon name="description" />
        </template>
      </q-input>
    </div>
  </CardContainer>

  <CardContainer>
    <div class="row q-pt-sm">
      <div class="col-12 q-px-sm q-pb-md">
        <div class="text-red text-weight-bold text-subtitle2">
          DO NOT FORGET TO ENTER DV NUMBER IF THIS APPLIES TO LIQUIDATION,
          EXTRACTION OF DATA FROM RRF REVERSE DV, AND CHECK CANCELLATION.
        </div>
      </div>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="DV Number"
        v-model="formdata.dvNumber"
      >
        <template v-slot:prepend>
          <q-icon name="badge" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Branch"
        v-model="formdata.branch"
      >
        <template v-slot:prepend>
          <q-icon name="apartment" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Amount"
        v-model="formdata.amount"
      >
        <template v-slot:prepend>
          <q-icon name="payments" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Bank"
        v-model="formdata.bank"
      >
        <template v-slot:prepend>
          <q-icon name="account_balance" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Check No."
        v-model="formdata.checkNo"
      >
        <template v-slot:prepend>
          <q-icon name="receipt_long" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Previous JV"
        v-model="formdata.previousJV"
      >
        <template v-slot:prepend>
          <q-icon name="history" />
        </template>
      </q-input>

      <div align="left" class="row q-col-gutter-sm q-mt-md">
        <q-btn-group push class="q-mx-sm">
          <q-btn
            push
            label="EXTRACT FROM RRF"
            color="primary"
            unelevated
            icon="content_paste_search"
          />

          <q-btn
            push
            label="REVERSE JV"
            color="negative"
            unelevated
            icon="undo"
          />

          <q-btn
            push
            label="TRANSFER EXPENSE"
            color="secondary"
            unelevated
            icon="swap_horiz"
          />

          <q-btn
            push
            label="TAKE UP SHARING"
            color="accent"
            unelevated
            icon="groups"
          />
        </q-btn-group>
      </div>
    </div>
  </CardContainer>
</template>
