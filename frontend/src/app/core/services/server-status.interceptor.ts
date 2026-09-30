import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { ServerStatusService } from './server-status.service';

export const serverStatusInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }

  const serverStatus = inject(ServerStatusService);

  return next(req).pipe(
    tap(() => serverStatus.markAvailable()),
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        serverStatus.markUnavailable();
      } else {
        serverStatus.markAvailable();
      }
      return throwError(() => error);
    }),
  );
};
