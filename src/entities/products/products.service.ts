import { Injectable } from '@nestjs/common';
import { Observable, from, of } from 'rxjs';
import { z } from 'zod';
import { JobSchema } from '../jobs/entities/job.entity.js';
import { ProductsDaoService } from './dao/products-dao.service.js';
import { CustomerProduct } from './entities/customer-product.schema.js';
import { ProductProductionStage } from './entities/product-production-stage.entity.js';
import { Product } from './entities/product.entity.js';
import { ValidationResult } from '../../lib/validation-result.dto.js';
import { Filter, ObjectId, WithId } from 'mongodb';
import { isFound } from '../../lib/assertions.js';
import { ProductList } from './dto/product-list.dto.js';
import { CreateProduct } from './dto/create-product.dto.js';
import { UpdateProduct } from './dto/update-product.dto.js';

export const JobLikeSchema = JobSchema.pick({ customer: true, products: true });
export type JobLike = z.infer<typeof JobLikeSchema>;

@Injectable()
export class ProductsService {
  constructor(private readonly productsDao: ProductsDaoService) {}

  getAll(
    filter: Filter<Product>,
    start?: number,
    limit?: number,
  ): Promise<WithId<ProductList>[]> {
    return this.productsDao.getAll(filter, start, limit);
  }

  getOneByName(name: string): Promise<WithId<Product>> {
    return isFound(this.productsDao.getOne(name));
  }

  getOneById(id: ObjectId): Promise<WithId<Product>> {
    return isFound(this.productsDao.getOne(id));
  }

  createOne(product: CreateProduct): Promise<WithId<Product>> {
    return isFound(this.productsDao.insertOne(product));
  }

  updateOne(id: ObjectId, update: UpdateProduct): Promise<WithId<Product>> {
    return isFound(this.productsDao.updateOne(id, update));
  }

  deleteOne(id: ObjectId): Promise<number> {
    return this.productsDao.deleteOne(id);
  }

  getCustomerProducts(customerName: string): Promise<CustomerProduct[]> {
    return this.productsDao.getCustomerProducts(customerName);
  }

  getProductionStages(name: string): Promise<ProductProductionStage[]> {
    return this.productsDao.getProductionStages(name);
  }

  async validateProperty<K extends keyof Pick<Product, 'name'>>(
    key: K,
    value: Product[K],
  ): Promise<ValidationResult> {
    const filter = { [key]: new RegExp(`^${value}$`, 'i') };
    const result = await this.productsDao.validate(filter);
    return { valid: result === 0, property: key, value };
  }

  touchProducts({ customer, products }: JobLike): Observable<any> {
    const names: string[] = products?.map((prod) => prod.name) || [];
    if (!names.length) {
      return of(false);
    }
    return from(this.productsDao.touchProduct(customer, names));
  }
}
