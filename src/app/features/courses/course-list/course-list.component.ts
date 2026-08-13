import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-list.component.html', // <-- Cambiar './course-list.html' por './course-list.component.html'
  styleUrls: ['./course-list.component.scss']
})
export class CourseListComponent {}
