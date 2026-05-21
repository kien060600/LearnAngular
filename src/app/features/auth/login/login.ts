import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

/**
 * Trang đăng nhập:
 *  - Form đăng nhập bằng email/mật khẩu (dùng Reactive Forms + validation).
 *  - Nút "Đăng nhập với Google" mô phỏng luồng OAuth2.
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);

  /** Đang xử lý đăng nhập (để hiện loading và khóa nút). */
  loading = signal(false);

  /** Form với validation: email hợp lệ, mật khẩu tối thiểu 6 ký tự. */
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  /** Đăng nhập bằng email/mật khẩu. */
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // hiện lỗi cho mọi ô
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.getRawValue();

    this.auth.login(email, password).subscribe({
      next: res => {
        this.notify.success(`Xin chào ${res.user.name}!`);
        this.redirectAfterLogin();
      },
      error: err => {
        this.notify.error(err.message);
        this.loading.set(false);
      },
    });
  }

  /** Mô phỏng đăng nhập OAuth2 với Google. */
  onGoogleLogin() {
    this.loading.set(true);
    this.notify.info('Đang chuyển hướng tới Google...');

    this.auth.loginWithGoogle().subscribe({
      next: res => {
        this.notify.success(`Đăng nhập Google thành công: ${res.user.name}`);
        this.redirectAfterLogin();
      },
      error: () => {
        this.notify.error('Đăng nhập Google thất bại');
        this.loading.set(false);
      },
    });
  }

  /** Điền nhanh tài khoản mẫu để bạn thử nghiệm. */
  fillDemo(role: 'admin' | 'user') {
    this.form.setValue({
      email: role === 'admin' ? 'admin@demo.com' : 'user@demo.com',
      password: role === 'admin' ? 'admin123' : 'user123',
    });
  }

  /** Sau khi đăng nhập: quay lại trang ban đầu (nếu có) hoặc /tasks. */
  private redirectAfterLogin() {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    this.router.navigateByUrl(redirect ?? '/tasks');
  }

  // Tiện ích cho template kiểm tra lỗi của từng ô.
  get email() { return this.form.controls.email; }
  get password() { return this.form.controls.password; }
}
