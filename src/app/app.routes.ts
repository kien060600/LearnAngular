import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Trang chủ — ai cũng vào được.
  {
    path: '',
    loadComponent: () => import('./features/home/home').then(m => m.Home),
  },
  // Đăng nhập.
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login),
  },
  // Danh sách công việc — yêu cầu đăng nhập (authGuard).
  {
    path: 'tasks',
    canActivate: [authGuard],
    loadComponent: () => import('./features/tasks/task-list/task-list').then(m => m.TaskList),
  },
  // Trang quản trị — yêu cầu vai trò admin (roleGuard).
  {
    path: 'admin',
    canActivate: [roleGuard('admin')],
    loadComponent: () => import('./features/admin/admin').then(m => m.Admin),
  },
  // Mọi URL khác → về trang chủ.
  { path: '**', redirectTo: '' },
];
