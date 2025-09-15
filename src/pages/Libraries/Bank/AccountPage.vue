<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar, exportFile } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { columns } from "./constants/columns";
import { redirect } from "./constants/bank-accounts-routes";
import { ParseCurrency } from "src/hooks/useDataManipulation";
import BaseTableFilter from "src/components/Base/BaseTableFilter.vue";

const rows = ref([]);
const active = ref([]);
const inactive = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const bankStore = useBankProfilingStore();
const confirm = ref(false);
const options = ref(["Active", "Inactive"]);
const type = ref("Active");
const dialogData = reactive({
  action: () => {},
  show: false,
  status: "",
  acctnumber: "",
});
const download = () => {};

const link = redirect();

const getBankAccounts = async () => {
  const response = await bankStore.getBankAccounts();
  active.value = response.banks;
  inactive.value = response.inactive;
  return response.banks;
};

const editBank = (id) => link.edit_page(id);

const handleChangeStatus = (id, status, acctnumber) => {
  const newStatus = status == 1 ? "Active" : "Inactive";
  dialogData.show = true;
  dialogData.acctnumber = acctnumber;
  dialogData.status = newStatus;
  console.log(status);
  dialogData.action = () => changeBankStatus(id, status);
};

const changeBankStatus = async (id, status) => {
  console.log(id);
  console.log(status);

  const newStatus = status != 1 ? 1 : 0;
  const formData = { status: newStatus };

  const response = await bankStore.updateBankStatus(formData, id);
  console.log(response);

  if (response.status === 200) {
    // add splice function here
    const bank = rows.value.find((data) => data.uid == id);
    bank.status = newStatus;

    if (newStatus) {
      const index = active.value.findIndex((data) => data.uid == id);
      active.value.splice(index, 1);
      inactive.value.unshift(bank);
      // rows.value = inactive.value;
    } else {
      const index = inactive.value.findIndex((data) => data.uid == id);
      inactive.value.splice(index, 1);
      // active.value.unshift(bank);
      rows.value = active.value;
    }

    $q.notify({
      message: `${response.data.message}`,
      type: "positive",
    });
  }
};

const handleChangeBankStatus = (type) => {
  if (type == "Active") {
    rows.value = active.value;
  } else if (type == "Inactive") {
    rows.value = inactive.value;
  } else {
    rows.value = [...active.value, ...inactive.value];
  }
};
onMounted(async () => {
  rows.value = await getBankAccounts();
  loading.value = false;
});

function wrapCsvValue(val, formatFn, row) {
  let formatted = formatFn !== void 0 ? formatFn(val, row) : val;

  formatted =
    formatted === void 0 || formatted === null ? "" : String(formatted);

  formatted = formatted.split('"').join('""');

  return `"${formatted}"`;
}

const exportTable = () => {
  // naive encoding to csv format

  columns.splice(9, 1);

  const data = rows.value.map((obj) => {
    console.log(obj.BegBal);
    if (obj.BegBal) {
      const string = obj.BegBal;
      obj.BegBal = string.replace(/₱/, "a");
    }
    return obj;
  });

  const content = [columns.map((col) => wrapCsvValue(col.label))]
    .concat(
      data.map((row) =>
        columns
          .map((col) =>
            wrapCsvValue(
              typeof col.field === "function"
                ? col.field(row)
                : row[col.field === void 0 ? col.name : col.field],
              col.format,
              row
            )
          )
          .join(",")
      )
    )
    .join("\r\n");

  const status = exportFile("table-export.csv", content, "text/csv");

  if (status !== true) {
    $q.notify({
      message: "Browser denied file download...",
      color: "negative",
      icon: "warning",
    });
  }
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
      :rows-per-page-options="[20, 30, 40]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="q-gutter-md">
          <q-btn
            push
            icon="add"
            label="New"
            color="primary"
            @click="link.add_page()"
          />
          <q-btn-dropdown push color="primary" icon="download">
            <div>
              <div class="column row">
                <q-btn class="q-px-xl" flat label="PDF" />
                <q-btn
                  class="q-px-xl"
                  flat
                  dense
                  label="EXCEL"
                  @click="exportTable"
                />
              </div>
            </div>
          </q-btn-dropdown>
        </div>
        <q-space />

        <q-input
          outlined
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
        <BaseTableFilter>
          <q-card style="min-width: 250px">
            <q-card-section class="q-gutter-sm">
              <q-select
                dense
                outlined
                v-model="type"
                :options="options"
                @update:model-value="handleChangeBankStatus"
                label="Select Branch"
                :null-value="null"
              />
            </q-card-section> </q-card
        ></BaseTableFilter>
      </template>
      <template v-slot:body-cell-BegBal="props">
        <!-- convert to peso -->
        <q-td>
          {{ ParseCurrency(parseFloat(props.row.BegBal)) }}
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            :icon="props.row.status == 1 ? 'toggle_off' : 'toggle_on'"
            :color="props.row.status == 1 ? 'red' : 'green'"
            align="center"
            @click="
              handleChangeStatus(
                props.row.uid,
                props.row.status,
                props.row.acctnumber
              )
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ props.row.status == 1 ? "Deactivate" : "Activate" }}
            </q-tooltip>
          </q-btn>

          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="editBank(props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>

  <!--Confirmation Modal-->
  <q-dialog v-model="dialogData.show" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="question_mark" color="primary" text-color="white" />
        <span class="q-ml-sm"
          >Change the status of
          <span class="text-subtitle2">{{ dialogData.acctnumber }} </span> to
          <b> {{ dialogData.status }}</b></span
        >
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Close" color="red" v-close-popup />
        <q-btn
          flat
          label="Confrim"
          color="primary"
          v-close-popup
          @click="dialogData.action"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
