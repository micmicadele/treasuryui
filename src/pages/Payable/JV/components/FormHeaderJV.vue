<script setup>
import { onMounted, ref, toRefs, watch, reactive } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotify } from "src/hooks/useNotify";
import { dvEntryOptions } from "src/pages/Payable/JV/composables/dv-entry-options";
import { useJVStore } from "src/stores/Payables/JV/jv-store";

const authStore = useAuthStore();
const { warning, danger, pageLoading } = useNotify();
const jvStore = useJVStore();
const { getDVPreview } = jvStore;

const emit = defineEmits([
  "extract-rrf",
  "reverse-jv",
  "transfer-expense",
  "take-up-sharing",
  "take-up-expense",
  "search-dv",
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
      branchLocation: "",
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

const dvDialog = reactive({
  show: false,
  payee: "",
  particulars: "",
  details: [],
  totalDebit: 0,
  totalCredit: 0,
});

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
});

const handleDVOkay = () => {
  formdata.value.amount = Number(dvDialog.totalDebit).toFixed(2);

  dvDialog.show = false;
};

const searchDV = async () => {
  if (!formdata.value.dvNumber) {
    warning("Please enter a DV Number.");
    return;
  }

  if (!formdata.value.branch) {
    warning("Please select a branch.");
    return;
  }

  pageLoading.value = true;

  try {
    const res = await getDVPreview({
      dvnumber: formdata.value.dvNumber,
      brcode: formdata.value.branch,
    });

    dvDialog.payee = res.payee ?? "";
    dvDialog.particulars = res.particulars ?? "";
    dvDialog.details = res.details ?? [];
    dvDialog.totalDebit = res.totalDebit ?? 0;
    dvDialog.totalCredit = res.totalCredit ?? 0;

    dvDialog.show = true;
  } catch (e) {
    danger(e?.response?.data?.message || "DV not found.");
  } finally {
    pageLoading.value = false;
  }
};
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
        @keyup.enter="searchDV"
      >
        <template v-slot:append>
          <q-btn icon="search" dense color="primary" @click="searchDV" />
        </template>
      </q-input>

      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-4 q-px-sm q-pb-md"
        label="Branch"
        v-model="formdata.branchLocation"
      >
        <template v-slot:prepend>
          <q-icon name="apartment" />
        </template>
      </q-input>
      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-2 q-px-sm q-pb-md"
        label="Branch Code"
        v-model="formdata.branch"
      >
        <template v-slot:prepend>
          <q-icon name="apartment" />
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-2 q-px-sm q-pb-md"
        label="Amount"
        v-model="formdata.amount"
        placeholder="0"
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

      <q-dialog v-model="dvDialog.show" persistent>
        <q-card style="width: 90vw; max-width: 1000px">
          <q-card-section>
            <div class="text-h6">DV Details</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="column q-gutter-sm">
              <div class="row">
                <div class="text-weight-bold" style="width: 100px">Payee :</div>
                <div>{{ dvDialog.payee }}</div>
              </div>

              <div class="row">
                <div class="text-weight-bold" style="width: 100px">
                  Particulars :
                </div>
                <div>{{ dvDialog.particulars }}</div>
              </div>
            </div>
          </q-card-section>

          <q-card-section>
            <q-table
              :dense="$q.screen.lt.md"
              flat
              bordered
              class="q-mt-md q-mb-xl"
              :rows="dvDialog.details"
              :columns="dvEntryOptions"
              row-key="acctcode"
              hide-bottom
              :rows-per-page-options="[0]"
              :pagination="{ rowsPerPage: 0 }"
              no-data-label="No Records available."
            >
              <template v-slot:body-cell-acctcode="props">
                <q-td :props="props" class="text-left">
                  {{ props.row.acctcode }}
                </q-td>
              </template>

              <template v-slot:body-cell-acctname="props">
                <q-td :props="props" class="text-left">
                  {{ props.row.acctname }}
                </q-td>
              </template>

              <template v-slot:body-cell-debit="props">
                <q-td :props="props" class="text-right">
                  {{
                    Number(props.row.debit || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })
                  }}
                </q-td>
              </template>

              <template v-slot:body-cell-credit="props">
                <q-td :props="props" class="text-right">
                  {{
                    Number(props.row.credit || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })
                  }}
                </q-td>
              </template>

              <template v-slot:bottom-row>
                <q-tr>
                  <q-td colspan="2" class="text-bold text-right"> TOTAL: </q-td>

                  <q-td class="text-right text-bold">
                    {{
                      Number(dvDialog.totalDebit).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })
                    }}
                  </q-td>

                  <q-td class="text-right text-bold">
                    {{
                      Number(dvDialog.totalCredit).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })
                    }}
                  </q-td>
                </q-tr>
              </template>
            </q-table>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="Close" color="negative" v-close-popup />

            <q-btn
              dense
              unelevated
              label="Okay"
              color="primary"
              @click="handleDVOkay"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <div class="col-12 q-px-sm q-pt-sm q-pb-md">
        <div class="row q-col-gutter-sm items-center justify-end">
          <div class="col-xs-12 col-sm-auto">
            <q-btn
              push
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
              push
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
              push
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
              push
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
