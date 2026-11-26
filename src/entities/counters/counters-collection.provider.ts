import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb/mongodb.js';
import { MONGO_CLIENT } from '../../database/mongo-connection.provider.js';

export const COUNTERS_COLLECTION = Symbol('COUNTERS_COLLECTION');
const COUNTERS_COLLECTION_NAME = 'counters';

export const provideCountersCollection: FactoryProvider = {
  provide: COUNTERS_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: (client: MongoClient) => {
    const collection = client.db().collection(COUNTERS_COLLECTION_NAME);
    return collection;
  },
};
