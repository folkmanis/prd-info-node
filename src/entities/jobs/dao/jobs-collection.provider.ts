import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb/mongodb.js';
import { MONGO_CLIENT } from '../../../database/mongo-connection.provider.js';

const JOBS_COLLECTION_NAME = 'jobs';

export const JOBS_COLLECTION = Symbol('JOBS_COLLECTION');

export const provideJobsCollection: FactoryProvider = {
  provide: JOBS_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: (client: MongoClient) => {
    const collection = client.db().collection(JOBS_COLLECTION_NAME);
    return collection;
  },
};
