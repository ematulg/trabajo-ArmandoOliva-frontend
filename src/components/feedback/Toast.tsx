import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

export function toastSuccess(text: string) {
  Swal.fire({ icon: 'success', title: text, timer: 1800, showConfirmButton: false });
}

export function toastError(text: string) {
  Swal.fire({ icon: 'error', title: text, timer: 2200, showConfirmButton: false });
}
