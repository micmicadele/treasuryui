<script setup>
import CardContainer from "src/components/CardContainer.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { reactive, toRefs, watch } from "vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import {
  referenceCERT_columns,
  referenceRPCF_columns,
  referenceRFV_columns,
} from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";

const props = defineProps({
  dialog: Object,
});

const { success, danger, warning } = useNotify();
const dvStore = useDVStore();
const { dialog } = toRefs(props);
const $q = useQuasar();

const columns = {
  cfp: referenceCERT_columns,
  rpcf: referenceRPCF_columns,
  rrf: referenceRFV_columns,
};

const confirmAction = (params, action) => {
  switch (action) {
    case "close":
      dialog.value.show = false;
      break;
    case "save":
      $q.dialog({
        title: "Confirm Action",
        message: `Are you sure?`,
        cancel: true,
        persistent: true,
        ok: {
          push: true,
          label: "Yes",
          color: "green",
        },
      }).onOk(() => {
        dialog.value.action();
      });
      break;
  }
};

const utility = reactive({
  loading: false,
});

//
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent medium>
    <q-card style="width: 800px; max-width: 90vw">
      <q-card-section class="row items-center">
        <q-avatar icon="download" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6">Details</span>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Reference Documents">
          <q-table
            :dense="$q.screen.lt.md"
            :rows="dialog.data"
            flat
            :columns="columns[dialog.type]"
            :loading="utility.loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            no-data-label="No Records available."
            class="q-mt-md q-mb-xl"
            hide-bottom
          >
            <template v-slot:bottom-row v-if="dialog.type != 'cfp'">
              <q-tr>
                <q-td colspan="4" class="text-bold text-right"
                  >TOTAL AMOUNT:
                </q-td>
                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      dialog.data?.reduce(
                        (a, b) =>
                          parseFloat(a) +
                          parseFloat(
                            b[dialog.type == "rrf" ? "rfvamount" : "pcvamount"]
                          ),
                        0
                      )
                    )
                  }}
                </q-td>
              </q-tr>
            </template>
          </q-table>

          <div align="right">
            <q-btn
              icon="download"
              label="Extract"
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
