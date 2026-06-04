<script setup>
import { onMounted, ref, toRefs, watch, reactive } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectDialog from "./SelectDialog.vue";
import useAuthStore from "src/stores/auth-user/auth-store";

const authStore = useAuthStore();

const emit = defineEmits([
  "extract-rrf",
  "reverse-jv",
  "transfer-expense",
  "take-up-sharing",
  "take-up-expense",
]);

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
  transferExpenseLoading: {
    type: Boolean,
    default: false,
  },
  takeUpSharingLoading: {
    type: Boolean,
    default: false,
  },
  takeUpExpenseLoading: {
    type: Boolean,
    default: false,
  },
});

const selectDialog = reactive({
  show: true,
  title: "Select JV",
  jvNo: "",
  selected: null,
});

const selectOptions = reactive({
  options: [],
});

const handleSubmitJV = (payload) => {
  const selectedBranch = selectOptions.options.find(
    (item) => item.value === payload.branch
  );

  formdata.value.jvNo = payload.jvNo;

  formdata.value.branch = selectedBranch ? selectedBranch.label : "";

  selectDialog.selected = payload.branch;

  selectDialog.show = false;
};

const { formdata } = toRefs(props);
const lastAutoBookEntryDate = ref("");

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${month}/${day}/${year}`;
};

const bookEntryDateFromJvNo = (jvNo) => {
  const parts = String(jvNo || "").split("-");

  if (parts.length < 2 || !parts[0] || !parts[1]) return "";

  const [year, month] = parts;

  return `${parts[1]}/28/${parts[0]}`;
};

const syncBookEntryDate = (jvNo) => {
  const bookEntryDate = bookEntryDateFromJvNo(jvNo);

  if (!bookEntryDate) return;

  if (
    !formdata.value.bookEntryDate ||
    formdata.value.bookEntryDate === lastAutoBookEntryDate.value
  ) {
    formdata.value.bookEntryDate = bookEntryDate;
    lastAutoBookEntryDate.value = bookEntryDate;
  }
};

watch(
  () => formdata.value.jvNo,
  (jvNo) => {
    if (!jvNo || jvNo.length !== 10) return;

    syncBookEntryDate(jvNo);
  }
);

onMounted(async () => {
  if (!formdata.value.datePrepared) {
    formdata.value.datePrepared = today();
  }

  syncBookEntryDate(formdata.value.jvNo);

  const branches = await authStore.fetchBranchAccess();

  selectOptions.options = branches || [];
});
</script>

<template>
  <SelectDialog
    :dialog="selectDialog"
    :options="selectOptions.options"
    @submit-jv="handleSubmitJV"
  />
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
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Book Entry Date"
        v-model="formdata.bookEntryDate"
        readonly
      >
        <template v-slot:prepend>
          <q-icon name="event" />
        </template>

        <template v-slot:append>
          <q-icon name="calendar_month" class="cursor-pointer">
            <q-popup-proxy cover transition-show="scale">
              <q-date v-model="formdata.bookEntryDate" mask="MM/DD/YYYY" />
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Date Prepared"
        v-model="formdata.datePrepared"
      >
        <template v-slot:prepend>
          <q-icon name="edit_calendar" />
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

      <div class="col-12 q-px-sm q-pt-sm q-pb-md">
        <div class="row q-col-gutter-sm items-center justify-end">
          <div class="col-xs-12 col-sm-auto">
            <q-btn
              class="jv-action-btn full-width"
              label="EXTRACT FROM RRF"
              color="primary"
              unelevated
              icon="content_paste_search"
              @click="emit('extract-rrf')"
            />
          </div>

          <div class="col-xs-12 col-sm-auto">
            <q-btn
              class="jv-action-btn full-width"
              label="REVERSE JV"
              color="negative"
              unelevated
              icon="undo"
              @click="emit('reverse-jv')"
            />
          </div>

          <div class="col-xs-12 col-sm-auto">
            <q-btn
              class="jv-action-btn full-width"
              label="TRANSFER EXPENSE"
              color="secondary"
              unelevated
              icon="swap_horiz"
              :loading="transferExpenseLoading"
              :disable="transferExpenseLoading"
              @click="emit('transfer-expense')"
            />
          </div>

          <div class="col-xs-12 col-sm-auto">
            <q-btn
              class="jv-action-btn full-width"
              label="TAKE UP SHARING"
              color="accent"
              unelevated
              icon="groups"
              :loading="takeUpSharingLoading"
              :disable="takeUpSharingLoading"
              @click="emit('take-up-sharing')"
            />
          </div>

          <div v-if="formdata.branch === '011'" class="col-xs-12 col-sm-auto">
            <q-btn
              class="jv-action-btn full-width"
              label="TAKE UP EXPENSE"
              color="deep-orange"
              unelevated
              icon="currency_exchange"
              :loading="takeUpExpenseLoading"
              :disable="takeUpExpenseLoading"
              @click="emit('take-up-expense')"
            />
          </div>
        </div>
      </div>
    </div>
  </CardContainer>
</template>

<style scoped>
.jv-action-btn {
  min-height: 40px;
  min-width: 164px;
}
</style>
