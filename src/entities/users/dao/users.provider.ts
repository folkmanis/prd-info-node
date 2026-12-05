import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { MONGO_CLIENT } from '../../../database/mongo-connection.provider.js';

export const USER_COLLECTION = Symbol('USER_COLLECTION');

export const provideUsersCollection: FactoryProvider = {
  provide: USER_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: (client: MongoClient) => {
    const collection = client.db().collection('users');
    return collection;
  },
};
