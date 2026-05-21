import { Injectable, computed, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { AuthResult, Role, User } from '../models/user.model';

/**
 * "Cơ sở dữ liệu" người dùng giả lập (thực tế nằm ở server).
 * Mật khẩu để trần cho dễ học — KHÔNG bao giờ làm vậy ở dự án thật!
 */
const MOCK_USERS: Array<User & { password: string }> = [
  {
    id: 1, name: 'Quản trị viên', email: 'admin@demo.com', role: 'admin',
    provider: 'local', password: 'admin123',
  },
  {
    id: 2, name: 'Trần Trung Kiên', email: 'user@demo.com', role: 'user',
    provider: 'local', password: 'user123',
  },
];

const STORAGE_KEY = 'auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Người dùng hiện tại (null = chưa đăng nhập). Lưu bằng signal. */
  private readonly _currentUser = signal<User | null>(this.loadFromStorage());

  /** Signal chỉ đọc — component dùng để hiển thị trạng thái đăng nhập. */
  readonly currentUser = this._currentUser.asReadonly();

  /** Đã đăng nhập hay chưa (computed: tự tính lại khi currentUser đổi). */
  readonly isLoggedIn = computed(() => this._currentUser() !== null);

  /** Người dùng có phải admin không. */
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  /** Đăng nhập bằng email + mật khẩu (mô phỏng gọi API trả về Observable). */
  login(email: string, password: string): Observable<AuthResult> {
    const found = MOCK_USERS.find(u => u.email === email && u.password === password);

    if (!found) {
      // delay(800) để giả lập độ trễ mạng cho giống thật.
      return throwError(() => new Error('Email hoặc mật khẩu không đúng')).pipe(delay(800));
    }

    const { password: _pw, ...user } = found; // loại bỏ mật khẩu khỏi dữ liệu trả về
    const result: AuthResult = { user, token: this.fakeToken(user) };

    return of(result).pipe(
      delay(800),
      tap(res => this.persist(res)), // lưu lại sau khi "server" trả về
    );
  }

  /**
   * Đăng nhập bằng Google — MÔ PHỎNG luồng OAuth2.
   *
   * Luồng OAuth2 thật gồm: chuyển hướng tới Google → người dùng đồng ý →
   * Google trả về authorization code → đổi code lấy access token.
   * Ở đây ta giả lập toàn bộ bằng một độ trễ rồi trả về 1 user "Google".
   */
  loginWithGoogle(): Observable<AuthResult> {
    const googleUser: User = {
      id: 99,
      name: 'Người dùng Google',
      email: 'google.user@gmail.com',
      role: 'user',
      provider: 'google',
      avatarUrl: 'https://i.pravatar.cc/100?img=12',
    };
    const result: AuthResult = { user: googleUser, token: this.fakeToken(googleUser) };

    return of(result).pipe(
      delay(1200), // OAuth2 thường lâu hơn vì có bước chuyển hướng
      tap(res => this.persist(res)),
    );
  }

  /** Đăng xuất — xóa thông tin khỏi signal và localStorage. */
  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  /** Kiểm tra người dùng hiện tại có một trong các vai trò cho phép không. */
  hasRole(...roles: Role[]): boolean {
    const user = this._currentUser();
    return user !== null && roles.includes(user.role);
  }

  /** Lấy token đã lưu (interceptor sẽ dùng để gắn vào header request). */
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEY + '_token');
  }

  // ===== Hàm nội bộ =====

  private persist(res: AuthResult): void {
    this._currentUser.set(res.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res.user));
    localStorage.setItem(STORAGE_KEY + '_token', res.token);
  }

  private loadFromStorage(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }

  private fakeToken(user: User): string {
    // Mô phỏng JWT: 3 phần ngăn cách bởi dấu chấm (header.payload.signature).
    const payload = btoa(JSON.stringify({ sub: user.id, role: user.role }));
    return `fake-jwt.${payload}.signature`;
  }
}
