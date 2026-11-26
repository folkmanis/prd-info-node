import { FactoryProvider } from '@nestjs/common';
import { Collection, MongoClient } from 'mongodb';
import { Message } from './entities/index.js';
import { MONGO_CLIENT } from '../database/mongo-connection.provider.js';

export const MESSAGES_COLLECTION = Symbol('messages');

export const provideMessagesCollection: FactoryProvider<Collection<Message>> = {
  provide: MESSAGES_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: async (client: MongoClient) => {
    const collection = client.db().collection<Message>('messages');
    await createIndexes(collection);
    return collection;
  },
};

async function createIndexes(collection: Collection<Message>) {
  return collection.createIndexes([
    {
      key: {
        timestamp: -1,
      },
      expireAfterSeconds: 60 * 60 * 24 * 7,
    },
    {
      key: {
        action: 1,
      },
    },
    {
      key: {
        module: 1,
      },
    },
  ]);
}
