<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch, onUnmounted } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/branch-deposit-routes";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { storeToRefs } from "pinia";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const depositStore = useDepositStore();
const link = redirect();

// Get reactive reference to newDeposits from store
const { newDeposits } = storeToRefs(depositStore);
const { setNewDeposit } = depositStore;

// Handle notification updates for deposits
const handleNotificationUpdate = (event, response) => {
  console.log("📬 Notification received in DepositPage:", event);

  if (response?.data?.data) {
    const incomingData = response.data.data;

    // Check if this is a deposit-related notification
    if (incomingData.type === "deposit" || incomingData.deposit_id) {
      console.log("💰 New deposit notification:", incomingData);

      // Add to newDeposits tracker
      setNewDeposit(incomingData);

      // Add to the table rows if not already present
      const exists = rows.value.find(
        (row) => row.deposit_id === incomingData.deposit_id
      );

      if (!exists) {
        rows.value.unshift({
          No: rows.value.length + 1,
          ...incomingData,
          newRecord: true,
        });
      }
    }
  }
};

const getDeposits = async () => {
  const response = await depositStore.getDeposits();
  console.log(response);
  return response;
};

const editDeposit = (id) => link.edit_page(id);

onMounted(async () => {
  rows.value = await getDeposits();
  loading.value = false;
});

// Cleanup on unmount
onUnmounted(() => {});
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
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />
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

      <!-- Highlight new deposits with a badge or background color -->
      <template v-slot:body="props">
        <q-tr :props="props" :class="props.row.newRecord ? 'bg-blue-1' : ''">
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            <template v-if="col.name === 'action'">
              <q-btn
                dense
                round
                flat
                icon="edit"
                align="center"
                @click="editDeposit(props.row.uid)"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Edit
                </q-tooltip>
              </q-btn>
            </template>
            <template v-else>
              {{ col.value }}
              <q-badge
                v-if="col.name === props.cols[0].name && props.row.newRecord"
                color="green"
                label="NEW"
                class="q-ml-sm"
              />
            </template>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
</template>
