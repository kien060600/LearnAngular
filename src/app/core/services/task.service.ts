import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Task, TaskStatus } from '../models/task.model';
import { AuthService } from './auth.service';

/** Dữ liệu công việc mẫu (giả lập database trên server). */
let MOCK_TASKS: Task[] = [
  {
    id: 1, title: 'Thiết kế giao diện trang chủ', description: 'Vẽ mockup và chọn màu sắc',
    status: 'done', ownerId: 2, ownerName: 'Trần Trung Kiên', createdAt: '2026-05-10',
  },
  {
    id: 2, title: 'Viết API đăng nhập', description: 'Endpoint POST /login trả về JWT',
    status: 'in-progress', ownerId: 2, ownerName: 'Trần Trung Kiên', createdAt: '2026-05-15',
  },
  {
    id: 3, title: 'Họp review dự án', description: 'Tổng kết tiến độ tuần với cả team',
    status: 'todo', ownerId: 1, ownerName: 'Quản trị viên', createdAt: '2026-05-20',
  },
];

let nextId = 4;

/**
 * Quản lý công việc — mô phỏng gọi API bằng Observable + delay().
 *
 * Phân quyền nằm ngay trong service:
 *  - admin: thấy & sửa được TẤT CẢ task.
 *  - user:  chỉ thấy & sửa task của chính mình.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private auth = inject(AuthService);

  /** Lấy danh sách task theo quyền của người dùng hiện tại. */
  getTasks(): Observable<Task[]> {
    const user = this.auth.currentUser();
    const visible = this.auth.isAdmin()
      ? MOCK_TASKS
      : MOCK_TASKS.filter(t => t.ownerId === user?.id);

    return of([...visible]).pipe(delay(500));
  }

  /** Lấy 1 task theo id (kèm kiểm tra quyền xem). */
  getTask(id: number): Observable<Task> {
    const task = MOCK_TASKS.find(t => t.id === id);
    if (!task) return throwError(() => new Error('Không tìm thấy công việc')).pipe(delay(300));
    if (!this.canEdit(task)) return throwError(() => new Error('Bạn không có quyền xem công việc này')).pipe(delay(300));
    return of({ ...task }).pipe(delay(300));
  }

  /** Tạo task mới — gán người sở hữu là người đang đăng nhập. */
  createTask(data: { title: string; description: string; status: TaskStatus }): Observable<Task> {
    const user = this.auth.currentUser()!;
    const task: Task = {
      id: nextId++,
      ...data,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    MOCK_TASKS = [...MOCK_TASKS, task];
    return of(task).pipe(delay(500));
  }

  /** Cập nhật task — chỉ cho phép nếu có quyền sửa. */
  updateTask(id: number, data: Partial<Task>): Observable<Task> {
    const task = MOCK_TASKS.find(t => t.id === id);
    if (!task || !this.canEdit(task)) {
      return throwError(() => new Error('Bạn không có quyền sửa công việc này')).pipe(delay(300));
    }
    Object.assign(task, data);
    return of({ ...task }).pipe(delay(500));
  }

  /** Xóa task — chỉ cho phép nếu có quyền. */
  deleteTask(id: number): Observable<void> {
    const task = MOCK_TASKS.find(t => t.id === id);
    if (!task || !this.canEdit(task)) {
      return throwError(() => new Error('Bạn không có quyền xóa công việc này')).pipe(delay(300));
    }
    MOCK_TASKS = MOCK_TASKS.filter(t => t.id !== id);
    return of(void 0).pipe(delay(500));
  }

  /** Quy tắc phân quyền: admin sửa được mọi task, user chỉ sửa task của mình. */
  canEdit(task: Task): boolean {
    const user = this.auth.currentUser();
    if (!user) return false;
    return user.role === 'admin' || task.ownerId === user.id;
  }
}
