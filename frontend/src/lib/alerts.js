import Swal from 'sweetalert2';

const baseOptions = {
  heightAuto: false,
  buttonsStyling: false,
  customClass: {
    popup: 'fixnear-swal-popup',
    title: 'fixnear-swal-title',
    htmlContainer: 'fixnear-swal-copy',
    confirmButton: 'fixnear-swal-confirm',
    cancelButton: 'fixnear-swal-cancel'
  },
  showClass: { popup: 'fixnear-swal-show' },
  hideClass: { popup: 'fixnear-swal-hide' }
};

export function showSuccess(title, text) {
  return Swal.fire({
    ...baseOptions,
    icon: 'success',
    title,
    text,
    timer: 2600,
    timerProgressBar: true,
    showConfirmButton: false
  });
}

export function showError(title, text) {
  return Swal.fire({
    ...baseOptions,
    icon: 'error',
    title,
    text,
    confirmButtonText: 'Got it'
  });
}

export function showWarning(title, text) {
  return Swal.fire({
    ...baseOptions,
    icon: 'warning',
    title,
    text,
    confirmButtonText: 'Got it'
  });
}

export function confirmAction(title, text, confirmButtonText = 'Yes, continue') {
  return Swal.fire({
    ...baseOptions,
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    focusCancel: true
  });
}

export function showLoading(title = 'Please wait…', text = 'We’re securely processing your request.') {
  return Swal.fire({
    ...baseOptions,
    title,
    text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading()
  });
}

export function closeAlert() {
  Swal.close();
}
