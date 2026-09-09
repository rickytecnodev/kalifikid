<template>
  <div class="input-group">
    <input
      :id="id"
      :value="modelValue"
      :type="visible ? 'text' : 'password'"
      class="form-control"
      :required="required"
      :autocomplete="autocomplete"
      :minlength="minlength"
      @input="onInput"
    >
    <button
      type="button"
      class="btn btn-outline-secondary"
      :title="visible ? 'Ocultar contraseña' : 'Ver contraseña'"
      :aria-label="visible ? 'Ocultar contraseña' : 'Ver contraseña'"
      @click="visible = !visible"
    >
      <i class="fa-solid" :class="visible ? 'fa-eye-slash' : 'fa-eye'"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
  modelValue: string;
  id: string;
  autocomplete?: string;
  required?: boolean;
  minlength?: number;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const visible = ref(false);

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
}
</script>
