<template>
  <div class="d-none d-md-flex align-items-center gap-2">
    <button type="button" class="btn btn-outline-secondary btn-sm text-nowrap" @click="$emit('plantilla')">
      <i class="fa-solid fa-file-arrow-down me-1"></i>Plantilla
    </button>
    <button type="button" class="btn btn-outline-secondary btn-sm text-nowrap" @click="trigger">
      <i class="fa-solid fa-file-import me-1"></i>Importar
    </button>
    <input ref="fileInput" type="file" accept=".csv,text/csv" class="d-none" @change="onChange">
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{
  plantilla: [];
  importar: [file: File];
}>();

const fileInput = ref<HTMLInputElement | null>(null);

function trigger() {
  fileInput.value?.click();
}

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) emit('importar', file);
}
</script>
