<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, onMounted } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";
import { useRoute } from "vue-router";
import { useQuasar } from "quasar";

const $q = useQuasar();
const { dashboard_page } = redirect();
const route = useRoute();
const loading = ref(false);

const rfvs = ref([]);
const selected = ref([]); // RFVs marked "To Be Replenished"
const selectedRfvs = ref([]); // Selection from Available RFVs
const selectedBack = ref([]); // Selection from To Be Replenished

const fetchDetails = async () => {
  loading.value = true;
  try {
    if (route.query.data) {
      const parsedData = JSON.parse(route.query.data);
      rfvs.value = Array.isArray(parsedData) ? parsedData : [];
      console.log("RFVs:", rfvs.value);
    }
  } catch (err) {
    console.error("Failed to fetch RFV details:", err);
  } finally {
    loading.value = false;
  }
};

// Move selected from Available → To Be Replenished
const moveToSelected = () => {
  selectedRfvs.value.forEach((rfv) => {
    if (!selected.value.find((s) => s.rfvnum === rfv.rfvnum)) {
      selected.value.push(rfv);
    }
  });
  rfvs.value = rfvs.value.filter((rfv) => !selectedRfvs.value.includes(rfv));
  selectedRfvs.value = [];
};

// Move selected from To Be Replenished → Available
const moveBack = () => {
  selectedBack.value.forEach((rfv) => {
    if (!rfvs.value.find((r) => r.rfvnum === rfv.rfvnum)) {
      rfvs.value.push(rfv);
    }
  });
  selected.value = selected.value.filter(
    (rfv) => !selectedBack.value.includes(rfv)
  );
  selectedBack.value = [];
};

onMounted(() => {
  fetchDetails();
});
</script>

<template>
  <PageWrapper>
    <div class="flex justify-between items-center q-mb-md">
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

    <LoadingComponent v-if="loading" :isSubmitting="loading" />

    <div v-else class="q-pa-md">
      <q-card flat bordered>
        <q-card-section>
          <div style="display: flex; gap: 16px; height: 400px">
            <!-- Left Table -->
            <div
              style="
                flex: 1;
                overflow-y: auto;
                border: 1px solid #e0e0e0;
                border-radius: 4px;
              "
            >
              <!-- Centered Title -->
              <div class="text-center text-weight-bold q-pa-sm">
                Available RFVs
              </div>

              <q-table
                :rows="rfvs"
                :columns="[
                  {
                    name: 'rfvnum',
                    label: 'RFV Number',
                    field: 'rfvnum',
                    align: 'center',
                  },
                  {
                    name: 'rfvdate',
                    label: 'RFV Date',
                    field: 'rfvdate',
                    align: 'center',
                    format: (val) => new Date(val).toLocaleDateString(),
                  },
                ]"
                row-key="rfvnum"
                flat
                bordered
                square
                hide-bottom
                selection="multiple"
                v-model:selected="selectedRfvs"
                no-data-label="No RFVs found"
                :pagination="{ rowsPerPage: 0 }"
              >
                <template v-slot:top-right>
                  <q-btn
                    label="Mark as To Be Replenished"
                    color="primary"
                    @click="moveToSelected"
                    :disable="!selectedRfvs.length"
                  />
                </template>
              </q-table>
            </div>

            <!-- Right Table -->
            <div
              style="
                flex: 1;
                overflow-y: auto;
                border: 1px solid #e0e0e0;
                border-radius: 4px;
              "
            >
              <!-- Centered Title -->
              <div class="text-center text-weight-bold q-pa-sm">Selected</div>

              <q-table
                :rows="selected"
                :columns="[
                  {
                    name: 'rfvnum',
                    label: 'RFV Number',
                    field: 'rfvnum',
                    align: 'center',
                  },
                  {
                    name: 'rfvdate',
                    label: 'RFV Date',
                    field: 'rfvdate',
                    align: 'center',
                    format: (val) => new Date(val).toLocaleDateString(),
                  },
                ]"
                row-key="rfvnum"
                flat
                bordered
                square
                hide-bottom
                selection="multiple"
                v-model:selected="selectedBack"
                no-data-label="No RFVs selected"
                :pagination="{ rowsPerPage: 0 }"
              >
                <template v-slot:top>
                  <q-btn
                    label="Move Back to Available"
                    color="secondary"
                    @click="moveBack"
                    :disable="!selectedBack.length"
                  />
                </template>
              </q-table>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </PageWrapper>
</template>
