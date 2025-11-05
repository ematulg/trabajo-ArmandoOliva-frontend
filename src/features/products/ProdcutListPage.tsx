import { useEffect, useState } from 'react';
import { Search, Edit2, Trash2, Plus } from 'lucide-react';
import Swal from 'sweetalert2';
import {
  getProducts,
  deleteProduct,
  updateProduct,
  createProduct,
} from '../../services/products.service';
import { getSuppliers } from '../../services/suppliers.service';

interface Supplier {
  id: number;
  name: string;
}

interface Product {
  id: number;
  sku: string;
  supplier_id: number;
  name: string;
  description: string;
  price: string;
  stock: number;
  is_active: boolean;
  createdAt: string;
  supplier?: Supplier;
}

export default function ProductsListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
    loadSuppliers();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const productsRes = await getProducts();
      setProducts(productsRes);
    } catch (error: any) {
      const message =
        error?.response?.data?.error || 'Ocurrió un error al cargar los productos.';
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

  const loadSuppliers = async () => {
    try {
      const suppliersRes = await getSuppliers();
      setSuppliers(suppliersRes);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los proveedores.',
        confirmButtonColor: '#2563eb',
      });
    }
  };

  const handleCreate = async () => {
    const supplierOptions = suppliers
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join('');

    const { value: formValues } = await Swal.fire({
      title: 'Nuevo Producto',
      html: `
        <div class="text-left">
          <label class="block text-sm text-gray-600 font-semibold mb-1">Nombre</label>
          <input id="swal-name" class="swal2-input" placeholder="Nombre del producto" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Descripción</label>
          <input id="swal-description" class="swal2-input" placeholder="Descripción" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Precio</label>
          <input id="swal-price" type="number" step="0.01" class="swal2-input" placeholder="0.00" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Stock</label>
          <input id="swal-stock" type="number" class="swal2-input" placeholder="Cantidad disponible" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Proveedor</label>
          <select id="swal-supplier" class="swal2-input">
            <option value="">Seleccione un proveedor</option>
            ${supplierOptions}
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
        const description = (document.getElementById('swal-description') as HTMLInputElement)?.value.trim();
        const price = (document.getElementById('swal-price') as HTMLInputElement)?.value.trim();
        const stock = Number((document.getElementById('swal-stock') as HTMLInputElement)?.value);
        const supplier_id = Number((document.getElementById('swal-supplier') as HTMLSelectElement)?.value);

        if (!name || !description || !price || !supplier_id) {
          Swal.showValidationMessage('Todos los campos son requeridos');
          return false;
        }

        return { name, description, price, stock, supplier_id };
      },
    });

    if (formValues) {
      try {
        await createProduct(formValues);
        Swal.fire({
          icon: 'success',
          title: 'Producto creado',
          text: `${formValues.name} se ha agregado correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message = error?.response?.data?.error || 'No se pudo crear el producto.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: message,
          confirmButtonColor: '#2563eb',
        });
      }
    }
  };

  const handleEdit = async (product: Product) => {
    const supplierOptions = suppliers
      .map(
        (s) =>
          `<option value="${s.id}" ${s.id === product.supplier_id ? 'selected' : ''}>${s.name}</option>`
      )
      .join('');

    const { value: formValues } = await Swal.fire({
      title: `Editar producto`,
      html: `
        <div class="text-left">
          <label class="block text-sm text-gray-600 font-semibold mb-1">SKU</label>
          <input id="swal-sku" class="swal2-input" value="${product.sku}" placeholder="SKU" readonly />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Nombre</label>
          <input id="swal-name" class="swal2-input" value="${product.name}" placeholder="Nombre" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Descripción</label>
          <input id="swal-description" class="swal2-input" value="${product.description}" placeholder="Descripción" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Precio</label>
          <input id="swal-price" type="number" step="0.01" class="swal2-input" value="${product.price}" placeholder="Precio" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Stock</label>
          <input id="swal-stock" type="number" class="swal2-input" value="${product.stock}" placeholder="Stock" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Proveedor</label>
          <select id="swal-supplier" class="swal2-input">
            ${supplierOptions}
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
        const description = (document.getElementById('swal-description') as HTMLInputElement)?.value.trim();
        const price = (document.getElementById('swal-price') as HTMLInputElement)?.value.trim();
        const stock = Number((document.getElementById('swal-stock') as HTMLInputElement)?.value);
        const supplier_id = Number((document.getElementById('swal-supplier') as HTMLSelectElement)?.value);

        if (!name || !description || !price || !supplier_id) {
          Swal.showValidationMessage('Todos los campos son requeridos');
          return false;
        }

        return { name, description, price, stock, supplier_id };
      },
    });

    if (formValues) {
      try {
        await updateProduct(product.id, formValues);
        Swal.fire({
          icon: 'success',
          title: 'Producto actualizado',
          text: `${formValues.name} se actualizó correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message = error?.response?.data?.error || 'No se pudo actualizar el producto.';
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
      title: `¿Eliminar ${name}?`,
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
        await deleteProduct(id);
        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          text: `${name} fue eliminado correctamente.`,
          confirmButtonColor: '#2563eb',
        });
        await loadData();
      } catch (error: any) {
        const message = error?.response?.data?.error || 'No se pudo eliminar el producto.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: message,
          confirmButtonColor: '#2563eb',
        });
      }
    }
  };

  const norm = (v: unknown) => (v ?? '').toString().toLowerCase().trim();
  const term = norm(search);

  const filteredProducts = products.filter((p) => {
    const byName = norm(p.name).includes(term);
    const bySku = norm(p.sku).includes(term);
    const bySupplier = norm(p.supplier?.name).includes(term);
    return byName || bySku || bySupplier;
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold text-blue-700">Productos</h1>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition font-medium"
        >
          <Plus size={16} /> Nuevo Producto
        </button>
      </div>

      <div className="flex items-center gap-3 bg-white p-4 rounded-lg shadow">
        <Search className="w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Buscar por nombre o SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border rounded-lg px-3 py-2 w-64"
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : filteredProducts.length === 0 ? (
        <p className="text-gray-500 italic">No hay productos que coincidan.</p>
      ) : (
        <>
          <table className="w-full bg-white rounded-lg shadow">
            <thead>
              <tr className="bg-orange-600 text-white text-left">
                <th className="p-3">ID</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Proveedor</th>
                <th className="p-3">Precio</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Creado</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{p.id}</td>
                  <td className="p-3 font-mono">{p.sku}</td>
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{p.supplier?.name || '—'}</td>
                  <td className="p-3">Q{p.price}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">{p.is_active ? 'Activo' : 'Inactivo'}</td>
                  <td className="p-3">{new Date(p.createdAt).toLocaleDateString('es-GT')}</td>
                  <td className="p-3 text-center flex justify-center gap-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition"
                    >
                      <Edit2 size={14} /> Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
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
