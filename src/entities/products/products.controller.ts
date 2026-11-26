import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Put,
  Query,
} from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { DeletedCountDto } from '../../lib/delete-result.dto.js';
import { ValidateObjectKeyPipe } from '../../lib/validate-object-key.pipe.js';
import { ValidationResultDto } from '../../lib/validation-result.dto.js';
import { ObjectIdDto } from '../../lib/zod-validators.js';
import { Modules } from '../../login/index.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ProductListDto } from './dto/product-list.dto.js';
import { ProductProductionStageDto } from './dto/product-production-stage.dto.js';
import { ProductQueryDto } from './dto/product-query.dto.js';
import { ProductDto } from './dto/product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { CustomerProductDto } from './entities/customer-product.schema.js';
import { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';

@Controller('products')
@Modules('jobs')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get(':name/productionStages')
  @ZodResponse({ type: ProductProductionStageDto })
  async getProductionStages(@Param('name') name: string) {
    return this.service.getProductionStages(name);
  }

  @Get('prices/customer/:customer')
  @ZodResponse({ type: CustomerProductDto })
  async getCustomerPrices(@Param('customer') customer: string) {
    return this.service.getCustomerProducts(customer);
  }

  @Get('validate/:property')
  @ZodResponse({ type: ValidationResultDto })
  async validate(
    @Param('property', new ValidateObjectKeyPipe<Product>('name'))
    property: keyof Pick<Product, 'name'>,
    @Query('value') value: string,
  ) {
    return this.service.validateProperty(property, value);
  }

  @Get('name/:name')
  @ZodResponse({ type: ProductDto })
  async getOneByName(@Param('name') name: string) {
    return this.service.getOneByName(name);
  }

  @Get(':id')
  @ZodResponse({ type: ProductDto })
  async getone(@Param('id') id: ObjectIdDto) {
    return this.service.getOneById(id);
  }

  @Get()
  @ZodResponse({ type: ProductListDto })
  async getAll(@Query() { filter, start, limit }: ProductQueryDto) {
    return this.service.getAll(filter, start, limit);
  }

  @Modules('jobs-admin')
  @Put()
  @ZodResponse({ type: ProductDto })
  async createOne(
    @Body()
    product: CreateProductDto,
  ) {
    return this.service.createOne(product);
  }

  @Modules('jobs-admin')
  @Patch(':id')
  @ZodResponse({ type: ProductDto })
  async updateOne(
    @Param('id') id: ObjectIdDto,
    @Body()
    product: UpdateProductDto,
  ) {
    return this.service.updateOne(id, product);
  }

  @Modules('jobs-admin')
  @Delete(':id')
  @ZodResponse({ type: DeletedCountDto })
  async deleteProducts(@Param('id') name: ObjectIdDto) {
    return this.service.deleteOne(name);
  }
}
