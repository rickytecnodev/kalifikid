<template>
  <span class="numero-cuadro">{{ valor }}</span>
</template>

<script setup lang="ts">
defineProps<{
  valor: number | string;
}>();
</script>

<style scoped>
.numero-cuadro {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.4rem;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  background: #fff;
  color: #495057;
  font-weight: 600;
  font-size: 0.9rem;
  line-height: 1;
}
</style>
