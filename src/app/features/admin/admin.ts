import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Task } from '../../core/models/task.model';
import { TaskService } from '../../core/services/task.service';

/**
 * Trang QUẢN TRỊ — chỉ admin mới vào được (chặn bởi roleGuard('admin')).
 * Hiển thị thống kê tổng quan tất cả công việc trong hệ thống.
 */
@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  private taskService = inject(TaskService);

  tasks = signal<Task[]>([]);

  // Các con số thống kê — computed tự tính lại khi `tasks` đổi.
  total = computed(() => this.tasks().length);
  todoCount = computed(() => this.tasks().filter(t => t.status === 'todo').length);
  inProgressCount = computed(() => this.tasks().filter(t => t.status === 'in-progress').length);
  doneCount = computed(() => this.tasks().filter(t => t.status === 'done').length);

  ngOnInit() {
    // Admin nên getTasks() trả về tất cả task.
    this.taskService.getTasks().subscribe(tasks => this.tasks.set(tasks));
  }
}
