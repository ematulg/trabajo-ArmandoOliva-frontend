import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

export async function confirm(text: string) {
  const r = await Swal.fire({ icon: 'question', title: text, showCancelButton: true, confirmButtonText: 'Aceptar', cancelButtonText: 'Cancelar' });
  return r.isConfirmed;
}
