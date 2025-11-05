import { useState } from 'react';
import { z } from 'zod';
import { login } from '../../services/auth.service';
import { toastError } from '../../components/feedback/Toast';
import { useNavigate } from 'react-router-dom';

const schema = z.object({
  email: z.string().email('Correo electrónico requerido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parse = schema.safeParse({ email, password });
    if (!parse.success) {
      const zerr: Record<string, string> = {};
      parse.error.issues.forEach((i) => {
        const key = i.path?.[0];
        if (key) zerr[key.toString()] = i.message;
      });
      setErrors(zerr);
      return;
    }
    setErrors({});
    try {
      setLoading(true);
      await login(email, password);
      navigate('/users');
    } catch (e) {
      toastError('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#E55228]">
      <div className="absolute inset-0 opacity-10"></div>
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white tracking-tight">Inventory App</h1>
          <p className="text-orange-100 mt-2 text-sm">Accede con tus credenciales</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-orange-100 text-sm mb-1">Correo electrónico</label>
            <input
              type="email"
              className="w-full px-4 py-2 rounded-lg bg-white/20 text-white placeholder-orange-200 focus:outline-none focus:ring-2 focus:ring-[#c2411e]"
              placeholder="usuario@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-orange-100 text-sm mb-1">Contraseña</label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded-lg bg-white/20 text-white placeholder-orange-200 focus:outline-none focus:ring-2 focus:ring-[#c2411e]"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 mt-3 text-white bg-[#c2411e] hover:bg-[#a63617] rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50"
          >
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>
          <a
            href="/forgot-password"
            className="block text-center text-orange-100 text-sm mt-3 hover:text-white transition"
          >
            ¿Olvidaste tu contraseña?
          </a>
        </form>
      </div>
    </div>
  );
}
