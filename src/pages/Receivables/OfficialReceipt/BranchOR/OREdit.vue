<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import ORForm from "./ORForEditForm.vue";
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { useBranchORStore } from "src/stores/Receivables/branch-or-store/official-receipt";
import { useNotify } from "src/hooks/useNotify";
import LoadingComponent from "src/components/LoadingComponent.vue";

const route = useRoute();
const { dashboard_page } = redirect();
const { success, warning, danger } = useNotify();
const { submitForm, fetchData } = useBranchORStore();
const { brcode, ornumber, id } = route.params;

const utility = reactive({
  loading: false,
});

const details = reactive({
  UniqueId: "",
  BrCode: "",
  OrNumber: "",
  OrDate: "",
  CheckNumber: "",
  CheckDate: "",
  BankName: "",
  RecAddress: "",
  RefDoc: "",
  RefDocName: "",
  RefNumber: "",
  RecFromName: "",
  RecFrom: "",
  Amount: "",
  VAT: "",
  Posted: "",
  Cancelled: "",
  OrSource: "",
  Remarks: "",
  PrNumber: "",
  PrDate: "",
  SoaNumber: "",
  Ordinal: "",
  ChkAmount: "",
  OrNoApplied: "",
  DateApplied: "",
  CARDAMOUNT: "",
  TrDate: "",
  Extracted: "",
  paidfor: "",
  paidforaddress: "",
  notes: "",
  entries: [],
});

const fetchORDetails = async () => {
  utility.loading = true;
  try {
    const response = await fetchData(
      {
        brcode: brcode,
        ornumber: ornumber,
        id: id,
      },
      "or-details"
    );

    const { head, entries } = response?.data;

    details.entries = entries;

    Object.keys(head).forEach((key) => {
      let value = head[key] ?? "";
      let loopData = "";

      if (typeof value === "string") {
        loopData = value ? value.trim() : "";
      } else if (typeof value === "number" || typeof value === "bigint") {
        loopData = value ? parseFloat(value).toFixed(2) : 0.0;
      } else {
        loopData = value ? value : "";
      }

      details[key] = loopData;
    });
    //
  } catch (error) {
    danger(error?.response?.data?.message || "Failed to fetch OR details");
    dashboard_page();
  } finally {
    utility.loading = false;
  }
  return;
};

const saveORDetails = async () => {
  utility.loading = true;

  if (details.entries.length === 0) {
    warning("Please add at least one entry before saving.");
    utility.loading = false;
    return;
  }

  //check if debit and credit are balanced
  const totalDebit = details.entries
    .reduce((sum, acc) => sum + (acc.debit ? parseFloat(acc.debit) : 0), 0)
    .toFixed(2);

  const totalCredit = details.entries
    .reduce((sum, acc) => sum + (acc.credit ? parseFloat(acc.credit) : 0), 0)
    .toFixed(2);

  if (totalDebit !== totalCredit) {
    warning("The total debit and credit must be equal.");
    utility.loading = false;
    return;
  }

  try {
    const response = await submitForm({ id: id, ...details }, "save-or");

    success(response?.data?.message || "OR details saved successfully.");

    dashboard_page();
  } catch (error) {
    danger(error?.response?.data?.message || "Failed to save OR details");
  } finally {
    utility.loading = false;
  }

  return;
};

onMounted(() => {
  fetchORDetails();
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

    <ORForm :details="details" :action="saveORDetails" />

    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>
