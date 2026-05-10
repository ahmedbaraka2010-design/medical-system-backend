import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

// ✅ types فوق مرة واحدة
type PaginationMeta = {
  total: number;
  page: number;
  lastPage: number;
};

type PaginationResponse<T> = {
  data: T;
  meta: PaginationMeta;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
};

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data: T | PaginationResponse<T>) => {
        // ✅ pagination
        if (this.isPaginated(data)) {
          return {
            success: true,
            data: data.data,
            meta: data.meta,
          };
        }

        // ✅ normal response
        return {
          success: true,
          data,
        };
      }),
    );
  }

  // ✅ type guard
  private isPaginated(data: unknown): data is PaginationResponse<T> {
    return (
      typeof data === 'object' &&
      data !== null &&
      'data' in data &&
      'meta' in data
    );
  }
}
