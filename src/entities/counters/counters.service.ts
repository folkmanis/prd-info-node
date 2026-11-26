import { Injectable } from '@nestjs/common';
import { CounterSchema, CounterType } from './counter.entity.js';
import { CountersDaoService } from './counters-dao.service.js';

@Injectable()
export class CountersService {
  constructor(private countersDao: CountersDaoService) {}

  async getNextId(counter: CounterType, increment = 1): Promise<number> {
    const value = await this.countersDao.getNextCounter(counter, increment);
    return CounterSchema.parse(value).lastId;
  }
}
