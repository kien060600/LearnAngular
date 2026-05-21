import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

/**
 * Thanh điều hướng trên cùng.
 * Hiển thị khác nhau tùy trạng thái đăng nhập và vai trò (phân quyền giao diện).
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private auth = inject(AuthService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  // Đưa các signal ra template để giao diện tự cập nhật.
  user = this.auth.currentUser;
  isLoggedIn = this.auth.isLoggedIn;
  isAdmin = this.auth.isAdmin;

  logout() {
    this.auth.logout();
    this.notify.info('Bạn đã đăng xuất');
    this.router.navigate(['/login']);
  }
}
