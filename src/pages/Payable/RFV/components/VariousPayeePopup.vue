<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { reactive, toRefs, watch } from "vue";
import { variousPayeeColumns } from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";

const props = defineProps({
  dialog: Object,
  payees: Array,
});

const { dialog, payees } = toRefs(props);
const { danger } = useNotify();
const $q = useQuasar();

const utility = reactive({
  loading: false,
});

const options = reactive({
  taxpayers: { main: payees.value || [], dump: payees.value || [] },
});

const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    const normalizedNeedle = String(needle).toLowerCase();

    options[type].main = options[type].dump.filter((v) => {
      const primaryVal = v[key] ? String(v[key]).toLowerCase() : "";
      const secondaryVal =
        secondaryKey && v[secondaryKey]
          ? String(v[secondaryKey]).toLowerCase()
          : "";

      return (
        primaryVal.includes(normalizedNeedle) ||
        (secondaryKey && secondaryVal.includes(normalizedNeedle))
      );
    });
  });
};

const formData = reactive({
  payee: "",
  tin: "",
  amount: "",
});

watch(
  () => payees.value,
  (newVal) => {
    options.taxpayers.main = newVal || [];
    options.taxpayers.dump = newVal || [];
  },
  { deep: true }
);

watch(
  () => formData.payee,
  (newVal) => {
    const selected = options.taxpayers.main.find((item) => item.TIN === newVal);
    formData.tin = selected ? selected.TIN : "";
  }
);

const clearForm = () => {
  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });
};

const manipulateEntry = (TIN, action) => {
  if (action === "remove") {
    dialog.value.data.payees = dialog.value.data.payees.filter(
      (item) => item.tin !== TIN
    );
    return;
  }

  if (formData.tin === "" || formData.payee === "") {
    danger("Please provide the payee!");
    return;
  }

  if (formData.amount <= 0) {
    danger("Please provide a valid amount!");
    return;
  }

  const exists = dialog.value.data.payees.find((item) => item.tin === TIN);

  if (exists) {
    const index = dialog.value.data.payees.indexOf(exists);

    if (index === -1) {
      return;
    }

    const amount = parseFloat(dialog.value.data.payees[index].amount);
    dialog.value.data.payees[index].amount = parseFloat(formData.amount) + amount;
  } else {
    const payeeName = options.taxpayers.main.find(
      (item) => item.TIN === TIN
    )?.RegName;

    dialog.value.data.payees.push({
      ...formData,
      tin: TIN,
      payee: payeeName ? payeeName : formData.payee,
    });
  }

  clearForm();
};

const confirmAction = (params, action) => {
  switch (action) {
    case "remove":
      manipulateEntry(params, "remove");
      break;
    case "add":
      manipulateEntry(params, "add");
      break;
    case "close":
      dialog.value.show = false;
      clearForm();
      break;
    case "save":
      $q.dialog({
        title: "Confirm Action",
        message: "Apply various payee entries?",
        cancel: true,
        persistent: true,
        ok: {
          push: true,
          label: "Yes",
          color: "green",
        },
      }).onOk(() => {
        dialog.value.show = false;
        clearForm();
      });
      break;
  }
};
</script>

<template>
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="add" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6">Various Payee Entry</span>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Entry Form">
          <div class="row q-gutter-md justify-center">
            <q-select
              outlined
              dense
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-4"
              v-model="formData.payee"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(val, update, abort, 'taxpayers', 'RegName', 'TIN')
              "
              :options="options.taxpayers.main"
              option-label="RegName"
              option-value="TIN"
              emit-value
              map-options
              label="Pay To"
              :null-value="null"
            />
            <q-input
              dense
              outlined
              readonly
              class="col-xs-12 col-md-4"
              v-model="formData.tin"
              label="TIN"
            />
            <q-input
              dense
              type="number"
              step="any"
              outlined
              class="col-xs-12 col-md-2"
              label="Amount"
              v-model="formData.amount"
            />
            <q-btn
              class="col-xs-12 col-md-1"
              color="primary"
              label="Add"
              icon="add"
              @click="confirmAction(formData.tin, 'add')"
            />
          </div>
          <q-table
            :dense="$q.screen.lt.md"
            :rows="dialog.data.payees"
            flat
            :columns="variousPayeeColumns"
            row-key="tin"
            :loading="utility.loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            no-data-label="No Records available."
            class="q-mt-md q-mb-xl"
            hide-bottom
          >
            <template v-slot:body-cell-action="props">
              <q-td :props="props" align="center">
                <q-btn
                  color="red"
                  icon="remove_circle"
                  dense
                  flat
                  @click="confirmAction(props.row.tin, 'remove')"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Remove Entry
                  </q-tooltip>
                </q-btn>
              </q-td>
            </template>
            <template v-slot:bottom-row>
              <q-tr>
                <q-td colspan="2" class="text-bold text-right">TOTAL: </q-td>

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      dialog.data.payees?.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.amount),
                        0
                      )
                    )
                  }}</q-td
                >
                <q-td width="100px" class="text-bold text-right"></q-td>
              </q-tr>
            </template>
          </q-table>

          <div align="right">
            <q-btn
              icon="save"
              label="Apply"
              color="primary"
              @click="confirmAction({}, 'save')"
            />
          </div>
        </CardContainer>
      </q-card-section>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="utility.loading" />
</template>
