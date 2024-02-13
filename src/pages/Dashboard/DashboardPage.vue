<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { columns } from "./constants/columns";
import InputForm from "src/components/QForms/InputForm.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const depositStore = useDepositStore();
const fixed = ref(false);
const check = reactive({
  number: "",
});
const disbursementColumn = [
  {
    name: "Amount",
    required: true,
    label: "Amount",
    align: "left",
    field: "Amount",
    format: (val) => `₱ ${val ?? 0}`,
    sortable: true,
  },
  {
    name: "Date",
    required: true,
    label: "Date",
    align: "left",
    field: "Date",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "DVNumber",
    required: true,
    label: "DVNumber",
    align: "left",
    field: "DVNumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
];

const disbursementRows = [
  { Amount: `100`, Date: `10/12/2023`, DVNumber: `23623` },
  { Amount: `200`, Date: `10/12/2023`, DVNumber: `23623` },
  { Amount: `300`, Date: `10/12/2023`, DVNumber: `23623` },
];

const getReports = async () => {
  return await depositStore.getReports();
};

onMounted(async () => {
  rows.value = await getReports();
  loading.value = false;
});

const showDisbursement = (data) => {
  fixed.value = true;
  console.log(data);
};
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-disbursement="props">
        <q-td style="cursor: pointer" @click="showDisbursement(props.row)">
          <q-chip color="purple-7" text-color="white">
            ₱ {{ props.row.disbursement }}
          </q-chip>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="fixed" persistent>
      <q-card>
        <q-card-section style="background-color: purple">
          <div class="text-h4 text-white">Disbursement</div>
          <div class="text-h6 text-white">
            Account For: BDO - Eternal Crematory - Binan
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section style="max-height: 50vh" class="scroll">
          <div class="row">
            <!-- <div class="col-xs-12 col-md-2 q-pb-md q-pl-sm text-subtitle1">
              ₱ 400.00
            </div> -->

            <InputForm
              design="col-xs-12 col-md-9 q-px-sm"
              label="Check Number"
              :model="check"
              id="number"
              :required="true"
            />

            <q-btn
              flat
              dense
              label="Add"
              color="purple-9"
              class="col-xs-12 col-md-3"
              icon="add"
            />

            <q-table
              class="col-xs-12 col-md-12"
              dense
              :columns="disbursementColumn"
              :rows="disbursementRows"
              hide-bottom
              no-data-label="No Records Available."
            >
            </q-table>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Close" color="red" v-close-popup />
          <!-- <q-btn flat label="Accept" color="primary" v-close-popup /> -->
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
