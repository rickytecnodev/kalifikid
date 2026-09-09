import { createRouter, createWebHashHistory } from 'vue-router';
import Home from '@/pages/Home.vue';
import Materias from '@/pages/Materias.vue';
import Alumnos from '@/pages/Alumnos.vue';
import Generador from '@/pages/Generador.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/materias',
    name: 'Materias',
    component: Materias
  },
  {
    path: '/alumnos',
    name: 'Alumnos',
    component: Alumnos
  },
  {
    path: '/generador',
    name: 'Generador',
    component: Generador
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;
