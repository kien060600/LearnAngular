import { Component, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskStatus } from '../../../core/models/task.model';

/** Dữ liệu form gửi lên component cha khi lưu. */
export interface TaskFormData {
  title: string;
  description: string;
  status: TaskStatus;
}

/**
 * Component CON — form tạo/sửa công việc.
 *
 * Minh họa giao tiếp cha-con kiểu mới của Angular:
 *  - input():  nhận dữ liệu từ cha (task cần sửa, hoặc null nếu tạo mới).
 *  - output(): gửi sự kiện lên cha (save / cancel).
 */
@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm {
  private fb = inject(FormBuilder);

  /** Task cần sửa do cha truyền vào (null = đang tạo mới). */
  editing = input<Task | null>(null);

  /** Sự kiện gửi lên cha. */
  save = output<TaskFormData>();
  cancel = output<void>();

  /** Tiêu đề đổi theo chế độ tạo mới hay sửa. */
  heading = computed(() => (this.editing() ? 'Sửa công việc' : 'Thêm công việc mới'));

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    status: ['todo' as TaskStatus, Validators.required],
  });

  constructor() {
    // effect() tự chạy lại mỗi khi signal `editing` thay đổi.
    // Dùng để đổ dữ liệu task cần sửa vào form (hoặc reset khi tạo mới).
    effect(() => {
      const task = this.editing();
      if (task) {
        this.form.setValue({ title: task.title, description: task.description, status: task.status });
      } else {
        this.form.reset({ title: '', description: '', status: 'todo' });
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue());
  }

  get title() { return this.form.controls.title; }
}
