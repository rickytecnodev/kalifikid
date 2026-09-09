import { createRouter, createWebHashHistory } from 'vue-router';
import Home from '@/pages/Home.vue';
import Materias from '@/pages/Materias.vue';
import Alumnos from '@/pages/Alumnos.vue';
import Generador from '@/pages/Generador.vue';
import Login from '@/pages/Login.vue';
import Perfil from '@/pages/Perfil.vue';
import { useAuthStore } from '@/stores/authStore';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { public: true }
  },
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
  },
  {
    path: '/perfil',
    name: 'Perfil',
    component: Perfil
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  auth.initFromStorage();
  if (!to.meta.public && !auth.user) {
    return { path: '/login' };
  }
  if (to.path === '/login' && auth.user) {
    return { path: '/' };
  }
  return true;
});

export default router;
