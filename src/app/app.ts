import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/navbar/navbar';
import { Notification } from './shared/notification/notification';

/**
 * Component gốc của ứng dụng.
 * Bố cục chung: Navbar (luôn hiện) + nội dung route (router-outlet) + Toast thông báo.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Notification],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
