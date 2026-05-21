import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard yêu cầu VAI TRÒ cụ thể (phân quyền).
 *
 * Đây là "guard factory": gọi roleGuard('admin') để tạo ra một guard
 * chỉ cho phép admin vào. Ví dụ dùng trong routes:
 *   { path: 'admin', canActivate: [roleGuard('admin')], ... }
 */
export function roleGuard(...allowedRoles: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const notify = inject(NotificationService);

    if (!auth.isLoggedIn()) {
      return router.createUrlTree(['/login']);
    }

    if (auth.hasRole(...allowedRoles)) {
      return true; // đúng vai trò → cho vào
    }

    // Đã đăng nhập nhưng không đủ quyền → báo lỗi và đẩy về trang chủ.
    notify.error('Bạn không có quyền truy cập trang này');
    return router.createUrlTree(['/tasks']);
  };
}
