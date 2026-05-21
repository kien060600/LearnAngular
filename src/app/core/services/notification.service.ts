import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
}

/**
 * Quản lý thông báo dạng "toast" hiện ở góc màn hình.
 *
 * Dùng SIGNAL để lưu danh sách thông báo — component nào đọc signal này
 * sẽ tự động cập nhật khi danh sách thay đổi (reactivity của Angular).
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  /** Danh sách thông báo đang hiển thị (signal — chỉ đọc từ bên ngoài). */
  readonly notifications = signal<Notification[]>([]);

  private nextId = 1;

  /** Hiện một thông báo và tự ẩn sau `duration` mili-giây. */
  show(message: string, type: NotificationType = 'info', duration = 3000): void {
    const notification: Notification = { id: this.nextId++, type, message };

    // Thêm vào cuối danh sách (giữ nguyên các thông báo cũ).
    this.notifications.update(list => [...list, notification]);

    // Tự động xóa sau khoảng thời gian định sẵn.
    setTimeout(() => this.dismiss(notification.id), duration);
  }

  // Các hàm tiện ích cho gọn khi dùng.
  success(message: string) { this.show(message, 'success'); }
  error(message: string)   { this.show(message, 'error', 4000); }
  info(message: string)    { this.show(message, 'info'); }
  warning(message: string) { this.show(message, 'warning'); }

  /** Đóng một thông báo theo id. */
  dismiss(id: number): void {
    this.notifications.update(list => list.filter(n => n.id !== id));
  }
}
