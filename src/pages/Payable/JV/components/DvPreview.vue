<script setup>
import { dvEntryOptions } from "src/pages/Payable/JV/composables/dv-entry-options";

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  dvNumber: {
    type: String,
    default: "",
  },
  payee: {
    type: String,
    default: "",
  },
  particulars: {
    type: String,
    default: "",
  },
  details: {
    type: Array,
    default: () => [],
  },
  totalDebit: {
    type: [Number, String],
    default: 0,
  },
  totalCredit: {
    type: [Number, String],
    default: 0,
  },
});

const emit = defineEmits(["update:modelValue", "okay"]);
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
    persistent
  >
    <q-card style="width: 90vw; max-width: 1000px">
      <q-card-section>
        <div class="text-h6">DV Details</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="column q-gutter-sm">
          <div class="row">
            <div class="text-weight-bold" style="width: 100px">DV Number :</div>
            <div>{{ dvNumber }}</div>
          </div>
          <div class="row">
            <div class="text-weight-bold" style="width: 100px">Payee :</div>
            <div>{{ payee }}</div>
          </div>

          <div class="row">
            <div class="text-weight-bold" style="width: 100px">
              Particulars :
            </div>
            <div>{{ particulars }}</div>
          </div>
        </div>
      </q-card-section>

      <q-card-section>
        <q-table
          :dense="$q.screen.lt.md"
          flat
          bordered
          class="q-mt-md q-mb-xl"
          :rows="details"
          :columns="dvEntryOptions"
          row-key="acctcode"
          hide-bottom
          :rows-per-page-options="[0]"
          :pagination="{ rowsPerPage: 0 }"
          no-data-label="No Records available."
        >
          <template #body-cell-acctcode="props">
            <q-td :props="props" class="text-left">
              {{ props.row.acctcode }}
            </q-td>
          </template>

          <template #body-cell-acctname="props">
            <q-td :props="props" class="text-left">
              {{ props.row.acctname }}
            </q-td>
          </template>

          <template #body-cell-debit="props">
            <q-td :props="props" class="text-right">
              {{
                Number(props.row.debit || 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })
              }}
            </q-td>
          </template>

          <template #body-cell-credit="props">
            <q-td :props="props" class="text-right">
              {{
                Number(props.row.credit || 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })
              }}
            </q-td>
          </template>

          <template #bottom-row>
            <q-tr>
              <q-td colspan="2" class="text-bold text-right"> TOTAL: </q-td>

              <q-td class="text-right text-bold">
                {{
                  Number(totalDebit).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })
                }}
              </q-td>

              <q-td class="text-right text-bold">
                {{
                  Number(totalCredit).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })
                }}
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          flat
          label="Close"
          color="negative"
          @click="emit('update:modelValue', false)"
        />

        <q-btn
          dense
          unelevated
          label="Okay"
          color="primary"
          @click="emit('okay')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
