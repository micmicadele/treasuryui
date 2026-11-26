<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { toRefs, reactive } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
});

const { data, action } = toRefs(props);
</script>
<template>
  <CardContainer title="Taxpayer Information">
    <q-form @submit.prevent class="tax-form">
      <q-card flat bordered class="form-card">
        <q-card-section class="q-pa-md">
          <div class="row q-col-gutter-md q-pa-sm">
            <!-- Type -->
            <div class="col-12 col-md-6">
              <div class="field-card">
                <div class="text-subtitle2 text-weight-medium q-mb-xs">
                  Type
                </div>

                <div class="text-caption text-grey-7 q-mb-md">
                  Select the type of payee
                </div>

                <q-option-group
                  v-model="data.Individual"
                  :options="[
                    { label: 'Supplier', value: 0 },
                    { label: 'Individual', value: 1 },
                  ]"
                  type="radio"
                  inline
                  color="primary"
                  dense
                />
              </div>
            </div>

            <!-- VAT -->
            <div class="col-12 col-md-6">
              <div class="field-card">
                <div class="text-subtitle2 text-weight-medium q-mb-xs">
                  VAT Registration
                </div>

                <div class="text-caption text-grey-7 q-mb-md">
                  Is this payee VAT-registered?
                </div>

                <q-checkbox
                  v-model="data.vat"
                  label="Vatable"
                  :true-value="1"
                  :false-value="0"
                  color="primary"
                  keep-color
                />
              </div>
            </div>
          </div>
        </q-card-section>
        <q-card-section class="q-pa-md">
          <!-- TIN Number -->
          <div class="form-row">
            <div class="form-label">TIN Number:</div>

            <div class="form-control">
              <div class="row q-col-gutter-sm">
                <div class="col-8 col-sm-8">
                  <q-input
                    v-model="data.TIN1"
                    outlined
                    dense
                    placeholder="#"
                    maxlength="9"
                  />
                </div>

                <div class="col-4 col-sm-4">
                  <q-input
                    v-model="data.TIN2"
                    outlined
                    dense
                    placeholder="#"
                    maxlength="5"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Individual fields -->
          <template v-if="data.Individual === 1">
            <div class="form-row">
              <div class="form-label">Last Name:</div>
              <div class="form-control">
                <q-input v-model="data.LastName" outlined dense />
              </div>
            </div>

            <div class="form-row">
              <div class="form-label">First Name:</div>
              <div class="form-control">
                <q-input v-model="data.FirstName" outlined dense />
              </div>
            </div>

            <div class="form-row">
              <div class="form-label">Middle Name:</div>
              <div class="form-control">
                <q-input v-model="data.MiddleName" outlined dense />
              </div>
            </div>

            <div class="form-row">
              <div class="form-label">Suffix Name:</div>
              <div class="form-control">
                <q-input
                  v-model="data.Suffix"
                  outlined
                  dense
                  placeholder="Jr., Sr., III..."
                />
              </div>
            </div>
          </template>

          <!-- Supplier / Registered Name -->
          <div v-if="data.Individual === 0" class="form-row">
            <div class="form-label">Registered Name:</div>

            <div class="form-control">
              <q-input
                v-model="data.RegName"
                type="textarea"
                autogrow
                outlined
              />
            </div>
          </div>

          <!-- Payee Name -->
          <div class="form-row">
            <div class="form-label">Payee Name:</div>

            <div class="form-control">
              <q-input
                v-model="data.PayeeName"
                outlined
                dense
                placeholder="Required"
              />
            </div>
          </div>

          <!-- Address -->
          <div class="form-row">
            <div class="form-label">Address:</div>

            <div class="form-control">
              <q-input
                v-model="data.Address1"
                type="textarea"
                autogrow
                outlined
              />
            </div>
          </div>

          <!-- City / Province -->
          <div class="form-row">
            <div class="form-label">City/Province:</div>

            <div class="form-control">
              <q-input v-model="data.Address2" outlined dense />
            </div>
          </div>

          <!-- ZIP Code -->
          <div class="form-row">
            <div class="form-label">Zip Code:</div>

            <div class="form-control">
              <q-input
                v-model="data.zipcode"
                outlined
                dense
                maxlength="4"
                placeholder="Required"
              />
            </div>
          </div>

          <!-- Purchase Type -->
          <div class="form-row">
            <div class="form-label">Purchase Type:</div>

            <div class="form-control">
              <q-select
                v-model="data.purctype"
                :options="[
                  { label: 'GOODS OTHER THAN CAPITAL GOODS' },
                  { label: 'SERVICES' },
                  { label: 'CAPITAL GOODS' },
                ]"
                option-label="label"
                option-value="label"
                emit-value
                clearable
                map-options
                outlined
                dense
                options-dense
              />
            </div>
          </div>

          <!-- ATC Code -->
          <div class="form-row">
            <div class="form-label">ATC Code:</div>

            <div class="form-control">
              <q-input
                v-model="data.atc_code"
                outlined
                dense
                placeholder="e.g. WI010, WC010"
                hint="Separate multiple codes with commas"
              />
            </div>
          </div>

          <!-- Status -->
          <div class="form-row">
            <div class="form-label">Status:</div>

            <div class="form-control">
              <q-select
                v-model="data.status"
                :options="[
                  { label: 'Active', value: 0 },
                  { label: 'Inactive', value: 1 },
                ]"
                option-label="label"
                option-value="value"
                emit-value
                map-options
                outlined
                dense
                options-dense
              />
            </div>
          </div>

          <!-- Address -->
          <div class="form-row">
            <div class="form-label">Remarks:</div>

            <div class="form-control">
              <q-input
                v-model="data.Remarks"
                type="textarea"
                autogrow
                placeholder="(Optional)"
                outlined
              />
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <!-- Actions -->
        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            type="submit"
            label="Save"
            icon="save"
            color="primary"
            unelevated
            no-caps
            @click="action"
          />
        </q-card-actions>
      </q-card>
    </q-form>
  </CardContainer>
</template>
<style scoped>
.field-card {
  height: 100%;
  padding: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  background: white;
}

.tax-form {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
}

.tax-header {
  background: #08086f;
  color: white;
  font-size: 18px;
  font-weight: 600;
  padding: 10px 14px;
  margin-bottom: 12px;
  border-radius: 4px;
}

.form-card {
  background: #fff;
  border-radius: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
  margin-bottom: 10px;
}

.form-label {
  padding-top: 9px;
  font-size: 14px;
  font-weight: 500;
  color: var(--q-dark, #333);
}

.form-control {
  min-width: 0;
  width: 100%;
}

/* Tablet */
@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 140px minmax(0, 1fr);
    gap: 8px;
  }

  .tax-header {
    font-size: 16px;
  }
}

/* Phone */
@media (max-width: 480px) {
  .form-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    margin-bottom: 14px;
  }

  .form-label {
    padding-top: 0;
    font-size: 13px;
    font-weight: 600;
  }

  .tax-header {
    font-size: 15px;
    padding: 10px 12px;
  }
}
</style>
