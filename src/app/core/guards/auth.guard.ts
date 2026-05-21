import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard yêu cầu ĐĂNG NHẬP.
 * Gắn vào route để chặn người chưa đăng nhập, tự đẩy về trang /login.
 *
 * CanActivateFn là kiểu guard dạng HÀM (Angular hiện đại) —
 * trả về true (cho vào) hoặc một UrlTree (chuyển hướng đi nơi khác).
 */
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  if (auth.isLoggedIn()) {
    return true; // đã đăng nhập → cho vào
  }

  notify.warning('Vui lòng đăng nhập để tiếp tục');
  // Lưu URL muốn vào để sau khi login xong quay lại đúng chỗ.
  return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
};
