import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, mergeMap, Observable, of } from 'rxjs';
import { JobLike, JobLikeSchema, ProductsService } from './products.service.js';

@Injectable()
export class TouchProductInterceptor implements NestInterceptor {
  private touch = <T>(job: T): Observable<T> => {
    if (isJobLike(job)) {
      return this.productsService.touchProducts(job).pipe(map(() => job));
    } else {
      return of(job);
    }
  };

  constructor(private readonly productsService: ProductsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(mergeMap((job) => this.touch(job)));
  }
}

function isJobLike(value: any): value is JobLike {
  return JobLikeSchema.safeParse(value).success;
}
