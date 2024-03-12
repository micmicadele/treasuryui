<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar, exportFile } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { columns } from "./constants/columns";
import { redirect } from "./constants/bank-accounts-routes";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const bankStore = useBankProfilingStore();

const download = () => {};

const link = redirect();

const getBankAccounts = async () => {
  const response = await bankStore.getBankAccounts();
  console.log(response);
  return response;
};

const editBank = (id) => link.edit_page(id);

onMounted(async () => {
  rows.value = await getBankAccounts();
  loading.value = false;
});

function wrapCsvValue(val, formatFn, row) {
  let formatted = formatFn !== void 0 ? formatFn(val, row) : val;

  formatted =
    formatted === void 0 || formatted === null ? "" : String(formatted);

  formatted = formatted.split('"').join('""');
  /**
   * Excel accepts \n and \r in strings, but some other CSV parsers do not
   * Uncomment the next two lines to escape new lines
   */
  // .split('\n').join('\\n')
  // .split('\r').join('\\r')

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
  // console.log(data);

  // return;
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
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />

        <q-space />

        <div class="q-px-lg">
          <q-btn-dropdown flat color="purple" label="Download" icon="download">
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
      <template v-slot:body-cell-BegBal="props">
        <q-td>P {{ parseFloat(props.row.BegBal).toLocaleString() }} </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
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
</template>
