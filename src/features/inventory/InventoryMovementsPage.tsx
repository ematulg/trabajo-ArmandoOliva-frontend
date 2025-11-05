import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import Swal from "sweetalert2";
import {
    getInventoryMovements,
    createInventoryMovement,
} from "../../services/inventory.service";
import { getProducts } from "../../services/products.service";

interface Product {
    id: number;
    name: string;
    stock: number;
}

interface InventoryMovement {
    id: number;
    reference_code: string;
    movement_type: string;
    description: string;
    total_items: number;
    createdAt: string;
    stocks?: {
        id: number;
        previous_stock: number;
        changed_stock: number;
        new_stock: number;
        reason: string;
    }[];
}

export default function InventoryMovementsPage() {
    const [movements, setMovements] = useState<InventoryMovement[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        loadData();
        loadProducts();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await getInventoryMovements();
            setMovements(data);
        } catch (error: any) {
            const message =
                error?.response?.data?.error || "Ocurrió un error al cargar los movimientos.";
            Swal.fire({
                icon: "error",
                title: "Error",
                text: message,
                confirmButtonColor: "#2563eb",
            });
        } finally {
            setLoading(false);
        }
    };

    const loadProducts = async () => {
        try {
            const productsRes = await getProducts();
            setProducts(productsRes);
        } catch {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "No se pudieron cargar los productos.",
                confirmButtonColor: "#2563eb",
            });
        }
    };

    const handleCreate = async () => {
        const productOptions = products
            .map((p) => `<option value="${p.id}">${p.name} (Stock: ${p.stock})</option>`)
            .join("");

        const { value: formValues } = await Swal.fire({
            title: "Nuevo Movimiento de Inventario",
            html: `
        <div class="text-left">
          <label class="block text-sm text-gray-600 font-semibold mb-1">Producto origen</label>
          <select id="swal-product" class="swal2-input">
            <option value="">Seleccione un producto</option>
            ${productOptions}
          </select>

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Tipo de movimiento</label>
          <select id="swal-type" class="swal2-input">
            <option value="ENTRY">Entrada</option>
            <option value="EXIT">Salida</option>
            <option value="ADJUSTMENT">Ajuste</option>
            <option value="TRANSFER">Transferencia</option>
          </select>

          <div id="transfer-section" style="display:none;">
            <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Producto destino</label>
            <select id="swal-target-product" class="swal2-input">
              <option value="">Seleccione producto destino</option>
              ${productOptions}
            </select>
          </div>

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Cantidad</label>
          <input id="swal-qty" type="number" min="1" class="swal2-input" placeholder="Cantidad" />

          <label class="block text-sm text-gray-600 font-semibold mb-1 mt-3">Descripción</label>
          <input id="swal-desc" class="swal2-input" placeholder="Descripción opcional" />
        </div>

        <script>
          const typeSelect = document.getElementById("swal-type");
          const transferSection = document.getElementById("transfer-section");
          typeSelect.addEventListener("change", () => {
            transferSection.style.display = typeSelect.value === "TRANSFER" ? "block" : "none";
          });
        </script>
      `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: "Registrar movimiento",
            cancelButtonText: "Cancelar",
            confirmButtonColor: "#2563eb",
            preConfirm: () => {
                const product_id = Number(
                    (document.getElementById("swal-product") as HTMLSelectElement)?.value
                );
                const movement_type = (document.getElementById("swal-type") as HTMLSelectElement)?.value;
                const quantity = Number(
                    (document.getElementById("swal-qty") as HTMLInputElement)?.value
                );
                const description = (
                    document.getElementById("swal-desc") as HTMLInputElement
                )?.value.trim();

                let target_product_id: number | null = null;
                if (movement_type === "TRANSFER") {
                    target_product_id = Number(
                        (document.getElementById("swal-target-product") as HTMLSelectElement)?.value
                    );
                }

                if (!product_id || !movement_type || !quantity) {
                    Swal.showValidationMessage("Todos los campos son requeridos");
                    return false;
                }

                if (movement_type === "TRANSFER" && !target_product_id) {
                    Swal.showValidationMessage("Debe seleccionar un producto destino para la transferencia");
                    return false;
                }

                return { product_id, movement_type, quantity, description, target_product_id };
            },
        });

        if (formValues) {
            try {
                await createInventoryMovement(formValues);
                Swal.fire({
                    icon: "success",
                    title: "Movimiento registrado",
                    text: `El movimiento se registró correctamente.`,
                    confirmButtonColor: "#2563eb",
                });
                await loadData();
            } catch (error: any) {
                const message =
                    error?.response?.data?.error || "No se pudo registrar el movimiento.";
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: message,
                    confirmButtonColor: "#2563eb",
                });
            }
        }
    };

    const norm = (v: unknown) => (v ?? "").toString().toLowerCase().trim();
    const term = norm(search);

    const filteredMovements = movements.filter((m) => {
        const byRef = norm(m.reference_code).includes(term);
        const byDesc = norm(m.description).includes(term);
        const byType = norm(m.movement_type).includes(term);
        return byRef || byDesc || byType;
    });

    const totalPages = Math.ceil(filteredMovements.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedMovements = filteredMovements.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-semibold text-blue-700">Movimientos de Inventario</h1>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition font-medium"
                >
                    <Plus size={16} /> Nuevo Movimiento
                </button>
            </div>

            <div className="flex items-center gap-3 bg-white p-4 rounded-lg shadow">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                    type="text"
                    placeholder="Buscar por tipo o código..."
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
            ) : filteredMovements.length === 0 ? (
                <p className="text-gray-500 italic">No hay movimientos que coincidan.</p>
            ) : (
                <>
                    <table className="w-full bg-white rounded-lg shadow">
                        <thead>
                            <tr className="bg-orange-600 text-white text-left">
                                <th className="p-3">Código</th>
                                <th className="p-3">Tipo</th>
                                <th className="p-3">Descripción</th>
                                <th className="p-3">Items</th>
                                <th className="p-3">Fecha</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedMovements.map((m) => (
                                <tr key={m.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-mono">{m.reference_code}</td>
                                    <td className="p-3">{m.movement_type}</td>
                                    <td className="p-3">{m.description || "—"}</td>
                                    <td className="p-3">{m.total_items}</td>
                                    <td className="p-3">
                                        {new Date(m.createdAt).toLocaleDateString("es-GT")}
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
