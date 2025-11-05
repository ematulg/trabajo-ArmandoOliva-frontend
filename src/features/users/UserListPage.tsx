import { useEffect, useState } from 'react';
import { Search, Edit2, Trash2, Plus } from 'lucide-react';
import Swal from 'sweetalert2';
import { getUsers, deleteUser, updateUser, createUser } from '../../services/users.service';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function UsersListPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const usersRes = await getUsers();
      setUsers(usersRes);
    } catch (error: any) {
      const message =
        error?.response?.data?.error || 'Ocurrió un error al cargar los usuarios.';
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#2563eb',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Nuevo Usuario',
      html: `
        <div class="text-left">
          <label class="block text-sm text-gray-600 font-semibold mb-1">Nombre</label>
          <input id="swal-name" class="swal2-input" placeholder="Nombre completo" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Correo</label>
          <input id="swal-email" class="swal2-input" placeholder="usuario@ejemplo.com" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Contraseña</label>
          <input id="swal-password" type="password" class="swal2-input" placeholder="••••••••" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Rol</label>
          <select id="swal-role" class="swal2-input">
            <option value="ADMIN">ADMIN</option>
            <option value="EMPLOYEE">EMPLOYEE</option>
          </select>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      preConfirm: () => {
        const name = (document.getElementById('swal-name') as HTMLInputElement)?.value.trim();
        const email = (document.getElementById('swal-email') as HTMLInputElement)?.value.trim();
        const password = (document.getElementById('swal-password') as HTMLInputElement)?.value.trim();
        const role = (document.getElementById('swal-role') as HTMLSelectElement)?.value;
        if (!name || !email || !password) {
          Swal.showValidationMessage('Todos los campos son requeridos');
          return false;
        }
        return { name, email, password, role };
      },
    });

    if (formValues) {
      try {
        await createUser(formValues);
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado',
          text: `${formValues.name} se ha registrado correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message =
          error?.response?.data?.error || 'No se pudo crear el usuario.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: message,
          confirmButtonColor: '#2563eb',
        });
      }
    }
  };

  const handleEdit = async (user: User) => {
    const { value: formValues } = await Swal.fire({
      title: `Editar usuario`,
      html: `
        <div class="text-left">
          <label class="block text-sm text-gray-600 font-semibold mb-1">Nombre</label>
          <input id="swal-name" class="swal2-input" value="${user.name}" placeholder="Nombre" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Correo</label>
          <input id="swal-email" class="swal2-input" value="${user.email}" placeholder="Correo" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Rol</label>
          <select id="swal-role" class="swal2-input">
            <option value="ADMIN" ${user.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
            <option value="USER" ${user.role === 'USER' ? 'selected' : ''}>USER</option>
          </select>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Guardar cambios',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      preConfirm: () => {
        const name = (document.getElementById('swal-name') as HTMLInputElement)?.value.trim();
        const email = (document.getElementById('swal-email') as HTMLInputElement)?.value.trim();
        const role = (document.getElementById('swal-role') as HTMLSelectElement)?.value;
        if (!name || !email) {
          Swal.showValidationMessage('Nombre y correo son requeridos');
          return false;
        }
        return { name, email, role };
      },
    });

    if (formValues) {
      try {
        await updateUser(user.id, formValues);
        Swal.fire({
          icon: 'success',
          title: 'Usuario actualizado',
          text: `${formValues.name} se actualizó correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message =
          error?.response?.data?.error || 'No se pudo actualizar el usuario.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: message,
          confirmButtonColor: '#2563eb',
        });
      }
    }
  };

  const handleDelete = async (id: number, name: string) => {
    const result = await Swal.fire({
      title: `¿Eliminar a ${name}?`,
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        await deleteUser(id);
        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          text: `${name} fue eliminado correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message =
          error?.response?.data?.error || 'No se pudo eliminar el usuario.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: message,
          confirmButtonColor: '#2563eb',
        });
      }
    }
  };

  // 🔍 Filtrado
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole ? u.role === selectedRole : true;
    return matchesSearch && matchesRole;
  });

  // 🔢 Paginación
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  const roles = Array.from(new Set(users.map((u) => u.role)));

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold text-blue-700">Usuarios</h1>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition font-medium"
        >
          <Plus size={16} /> Nuevo Usuario
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-lg shadow">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border rounded-lg px-3 py-2 w-64"
          />
        </div>

        <select
          value={selectedRole}
          onChange={(e) => {
            setSelectedRole(e.target.value);
            setCurrentPage(1);
          }}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">Todos los roles</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : filteredUsers.length === 0 ? (
        <p className="text-gray-500 italic">No hay usuarios que coincidan.</p>
      ) : (
        <>
          <table className="w-full bg-white rounded-lg shadow">
            <thead>
              <tr className="bg-orange-600 text-white text-left">
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Correo</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Creado</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((u) => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{u.id}</td>
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">
                    {new Date(u.createdAt).toLocaleDateString('es-GT')}
                  </td>
                  <td className="p-3 text-center flex justify-center gap-2">
                    <button
                      onClick={() => handleEdit(u)}
                      className="flex items-center gap-1 bg-blue-500 hover:bg-orange-600 text-white px-3 py-1 rounded-lg text-sm transition"
                    >
                      <Edit2 size={14} /> Editar
                    </button>
                    <button
                      onClick={() => handleDelete(u.id, u.name)}
                      className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition"
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-center mt-4 gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="px-2 py-1 text-sm text-gray-600">
              Página {currentPage} de {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </div>
  );
}
