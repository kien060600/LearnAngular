import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Interceptor: tự động gắn token vào MỌI request HTTP và xử lý lỗi chung.
 *
 * Lưu ý: app này dùng dữ liệu giả lập (chưa gọi HTTP thật), nên interceptor
 * hiện chưa chạy. Nó được để sẵn để minh họa cấu trúc dự án thật — khi bạn
 * thay TaskService bằng HttpClient gọi API thật, interceptor sẽ hoạt động ngay.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotificationService);

  const token = auth.getToken();

  // Request là immutable → phải clone để thêm header.
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError(error => {
      if (error.status === 401) {
        notify.error('Phiên đăng nhập đã hết hạn');
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};
