<template>
  <select
    v-if="opciones.length"
    class="form-select form-select-sm"
    :value="nivelActual"
    @change="onChange"
  >
    <option value="">—</option>
    <option v-for="n in opcionesVisibles" :key="n" :value="n">{{ n }}</option>
  </select>
  <span v-else class="text-muted small">—</span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useMateriasStore } from '@/stores/materiasStore';
import type { Nivel } from '@/types/materia';

const props = defineProps<{
  nivel: Nivel | undefined;
  materiaId: string;
}>();

const emit = defineEmits<{
  (e: 'update', nivel: Nivel | null): void;
}>();

const materiasStore = useMateriasStore();

const opciones = computed(() => materiasStore.valoresDeMateria(props.materiaId));

const opcionesVisibles = computed(() => {
  const lista = [...opciones.value];
  if (props.nivel != null && !lista.includes(props.nivel)) lista.push(props.nivel);
  return lista.sort((a, b) => b - a);
});

const nivelActual = computed(() => {
  if (props.nivel == null) return '';
  return String(props.nivel);
});

function onChange(event: Event) {
  const raw = (event.target as HTMLSelectElement).value;
  if (raw === '') {
    emit('update', null);
    return;
  }
  emit('update', Number(raw));
}
</script>
