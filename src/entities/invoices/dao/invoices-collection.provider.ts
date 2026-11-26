import { FactoryProvider } from '@nestjs/common';
import { MongoClient } from 'mongodb';
import { MONGO_CLIENT } from '../../../database/mongo-connection.provider.js';
import { Invoice, INVOICE_SCHEMA } from '../entities/invoice.entity.js';

export const INVOICES_COLLECTION_NAME = 'invoices';
export const INVOICES_COLLECTION = Symbol(INVOICES_COLLECTION_NAME);

export const provideInvoicesCollection: FactoryProvider = {
  provide: INVOICES_COLLECTION,
  inject: [MONGO_CLIENT],
  useFactory: async (client: MongoClient) => {
    const collection = client
      .db()
      .collection<Invoice>(INVOICES_COLLECTION_NAME);

    try {
      await client.db().createCollection(INVOICES_COLLECTION_NAME, {
        validator: {
          $jsonSchema: INVOICE_SCHEMA,
        },
      });
    } catch (error) {}

    collection.createIndexes([
      {
        key: { invoiceId: 1 },
        unique: true,
      },
    ]);
    return collection;
  },
};
