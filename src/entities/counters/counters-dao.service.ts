import { Inject, Injectable } from '@nestjs/common';
import { COUNTERS_COLLECTION } from './counters-collection.provider.js';
import { Collection } from 'mongodb';
import { Counter, CounterType } from './counter.entity.js';

@Injectable()
export class CountersDaoService {
  constructor(
    @Inject(COUNTERS_COLLECTION) private collection: Collection<Counter>,
  ) {}

  getNextCounter(
    counter: CounterType,
    increment: number,
  ): Promise<Counter | null> {
    return this.collection.findOneAndUpdate(
      {
        counter,
      },
      {
        $inc: { lastId: increment },
      },
      {
        returnDocument: 'after',
      },
    );
  }
}
