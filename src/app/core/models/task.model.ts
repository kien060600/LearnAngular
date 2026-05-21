/** Trạng thái của một công việc. */
export type TaskStatus = 'todo' | 'in-progress' | 'done';

/** Một công việc (task) trong hệ thống. */
export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  /** id của người sở hữu task này — dùng để phân quyền xem/sửa. */
  ownerId: number;
  ownerName: string;
  createdAt: string;
}

/** Nhãn hiển thị tiếng Việt cho từng trạng thái. */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': 'Cần làm',
  'in-progress': 'Đang làm',
  'done': 'Hoàn thành',
};
