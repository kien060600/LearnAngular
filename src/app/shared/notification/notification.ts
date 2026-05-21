import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

/**
 * Hiển thị các thông báo toast ở góc màn hình.
 * Đọc trực tiếp signal `notifications` từ service — tự cập nhật khi có thay đổi.
 */
@Component({
  selector: 'app-notification',
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class Notification {
  private service = inject(NotificationService);

  // Lấy signal ra để dùng trong template.
  notifications = this.service.notifications;

  dismiss(id: number) {
    this.service.dismiss(id);
  }
}
