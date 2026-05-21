import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Task, STATUS_LABELS } from '../../../core/models/task.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { TaskService } from '../../../core/services/task.service';
import { TaskForm, TaskFormData } from '../task-form/task-form';

/**
 * Component CHA — danh sách công việc.
 * Tải dữ liệu, hiển thị, và điều phối form con (TaskForm) để tạo/sửa.
 */
@Component({
  selector: 'app-task-list',
  imports: [TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList implements OnInit {
  private taskService = inject(TaskService);
  private notify = inject(NotificationService);
  private auth = inject(AuthService);

  readonly STATUS_LABELS = STATUS_LABELS;

  tasks = signal<Task[]>([]);
  loading = signal(false);

  /** Form đang mở hay không. */
  showForm = signal(false);
  /** Task đang được sửa (null = đang tạo mới). */
  editingTask = signal<Task | null>(null);

  isAdmin = this.auth.isAdmin;

  /** Tiêu đề trang đổi theo vai trò. */
  pageTitle = computed(() =>
    this.isAdmin() ? 'Tất cả công việc (Admin)' : 'Công việc của tôi',
  );

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.loading.set(true);
    this.taskService.getTasks().subscribe({
      next: tasks => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: err => {
        this.notify.error(err.message);
        this.loading.set(false);
      },
    });
  }

  openCreate() {
    this.editingTask.set(null);
    this.showForm.set(true);
  }

  openEdit(task: Task) {
    this.editingTask.set(task);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingTask.set(null);
  }

  /** Nhận sự kiện save từ form con. */
  onSave(data: TaskFormData) {
    const editing = this.editingTask();

    const request$ = editing
      ? this.taskService.updateTask(editing.id, data)
      : this.taskService.createTask(data);

    request$.subscribe({
      next: () => {
        this.notify.success(editing ? 'Đã cập nhật công việc' : 'Đã thêm công việc mới');
        this.closeForm();
        this.loadTasks();
      },
      error: err => this.notify.error(err.message),
    });
  }

  deleteTask(task: Task) {
    if (!confirm(`Xóa công việc "${task.title}"?`)) return;

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.notify.success('Đã xóa công việc');
        this.loadTasks();
      },
      error: err => this.notify.error(err.message),
    });
  }

  /** Kiểm tra quyền sửa/xóa từng task (để ẩn/hiện nút). */
  canEdit(task: Task): boolean {
    return this.taskService.canEdit(task);
  }
}
