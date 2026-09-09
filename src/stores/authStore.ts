import { defineStore } from 'pinia';
import md5 from 'md5';
import { supabase } from '@/utils/supabase';
import type { UsuarioSesion } from '@/types/usuario';

const STORAGE_KEY = 'califikidUser';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as UsuarioSesion | null,
    loading: false,
    error: null as string | null
  }),
  getters: {
    isLoggedIn: (state) => !!state.user,
    usuarioId: (state) => state.user?.id ?? null
  },
  actions: {
    async login(email: string, password: string): Promise<boolean> {
      this.loading = true;
      this.error = null;
      const emailNorm = email.trim().toLowerCase();
      const passwordHash = md5(password);
      const { data, error } = await supabase
        .from('califikid_usuarios')
        .select('id, nombre, email, rol')
        .eq('email', emailNorm)
        .eq('password', passwordHash)
        .single();

      if (error || !data) {
        this.loading = false;
        this.error = 'Correo o contraseña incorrectos.';
        return false;
      }

      this.user = data as UsuarioSesion;
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.user));
      } catch {
        /* ignore */
      }
      this.loading = false;
      return true;
    },
    logout() {
      this.user = null;
      this.error = null;
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    },
    persistSession() {
      if (!this.user) return;
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.user));
      } catch {
        /* ignore */
      }
    },
    async actualizarPerfil(payload: {
      nombre: string;
      email: string;
      passwordActual?: string;
      passwordNueva?: string;
    }): Promise<void> {
      if (!this.user) throw new Error('No hay sesión.');
      const nombre = payload.nombre.trim();
      const email = payload.email.trim().toLowerCase();
      if (!nombre) throw new Error('El nombre es obligatorio.');
      if (!email) throw new Error('El correo es obligatorio.');

      const cambios: {
        nombre: string;
        email: string;
        password?: string;
        updated_at: string;
      } = {
        nombre,
        email,
        updated_at: new Date().toISOString()
      };

      if (payload.passwordNueva) {
        const actual = payload.passwordActual?.trim() ?? '';
        if (!actual) throw new Error('Escribe tu contraseña actual.');
        const { data: coincide, error: errPass } = await supabase
          .from('califikid_usuarios')
          .select('id')
          .eq('id', this.user.id)
          .eq('password', md5(actual))
          .maybeSingle();
        if (errPass) throw new Error(errPass.message);
        if (!coincide) throw new Error('La contraseña actual no es correcta.');
        cambios.password = md5(payload.passwordNueva);
      }

      const { data, error } = await supabase
        .from('califikid_usuarios')
        .update(cambios)
        .eq('id', this.user.id)
        .select('id, nombre, email, rol')
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error('Ese correo ya está en uso.');
        }
        throw new Error(error.message);
      }
      this.user = data as UsuarioSesion;
      this.persistSession();
    },
    initFromStorage() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) this.user = JSON.parse(raw) as UsuarioSesion;
      } catch {
        this.user = null;
      }
    }
  }
});

export function requireUsuarioId(): number {
  const auth = useAuthStore();
  if (!auth.user) throw new Error('No hay sesión. Inicia sesión para continuar.');
  return auth.user.id;
}
