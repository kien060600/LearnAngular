/**
 * Vai trò người dùng — dùng cho phân quyền (authorization).
 * - admin: toàn quyền, quản lý tất cả công việc của mọi người.
 * - user:  chỉ quản lý công việc của chính mình.
 */
export type Role = 'admin' | 'user';

/** Thông tin người dùng đang đăng nhập. */
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** Nguồn đăng nhập: tài khoản nội bộ hay OAuth2 (Google). */
  provider: 'local' | 'google';
  avatarUrl?: string;
}

/** Dữ liệu trả về sau khi đăng nhập thành công. */
export interface AuthResult {
  user: User;
  /** Token giả lập (mô phỏng JWT) — thực tế sẽ do server cấp. */
  token: string;
}
