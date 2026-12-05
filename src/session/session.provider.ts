import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { MONGO_CLIENT } from '../database/mongo-connection.provider.js';

export const SESSION_COLLECTION = Symbol('SESSION_COLLECTION');

export const provideSessionCollection: FactoryProvider = {
  provide: SESSION_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: (client: MongoClient) => {
    return client.db().collection('sessions');
  },
};
