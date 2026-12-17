import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Small toast messages after save / delete / errors. */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  constructor(private snackBar: MatSnackBar) {}

  success(message: string): void {
    this.snackBar.open(message, 'OK', {
      duration: 3000, horizontalPosition: 'right', verticalPosition: 'top', panelClass: 'snack-success'
    });
  }

  error(message = 'Something went wrong. Please try again.'): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000, horizontalPosition: 'right', verticalPosition: 'top', panelClass: 'snack-error'
    });
  }
}
