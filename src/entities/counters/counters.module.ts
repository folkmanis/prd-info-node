import { Module } from '@nestjs/common';
import { CountersService } from './counters.service.js';
import { provideCountersCollection } from './counters-collection.provider.js';
import { CountersDaoService } from './counters-dao.service.js';

@Module({
  providers: [provideCountersCollection, CountersDaoService, CountersService],
  exports: [CountersService],
})
export class CountersModule {}
