import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { MONGO_CLIENT } from '../../../database/mongo-connection.provider.js';

export const PRODUCTS_COLLECTION = Symbol('PRODUCTS_COLLECTION');

const PRODUCTS_COLLECTION_NAME = 'products';

export const provideProductsCollection: FactoryProvider = {
  provide: PRODUCTS_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: (client: MongoClient) => {
    return client.db().collection(PRODUCTS_COLLECTION_NAME);
  },
};
