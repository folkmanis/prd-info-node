import { Inject, Injectable } from '@nestjs/common';
import { Collection, ObjectId } from 'mongodb';
import { from, Observable } from 'rxjs';
import {
  NotificationsService,
  SystemNotification,
  Systemoperations,
} from '../notifications/index.js';
import { SystemModules } from '../preferences/index.js';
import { Message } from './entities/index.js';
import { MESSAGES_COLLECTION } from './messages-collection.provider.js';

@Injectable()
export class MessagesService {
  constructor(
    private notifications: NotificationsService,
    @Inject(MESSAGES_COLLECTION) private collection: Collection<Message>,
  ) {}

  async getMessages(
    ...args: [Date, SystemModules[], string]
  ): Promise<Message[]> {
    return this.collection
      .aggregate(this.pipeline(...args))
      .toArray() as Promise<Message[]>;
  }

  async getOneMessage(
    _id: ObjectId,
    ...args: [Date, SystemModules[], string]
  ): Promise<Message | undefined> {
    const pipeline = [
      {
        $match: {
          _id,
        },
      },
      ...this.pipeline(...args),
    ];

    const aggr = (await this.collection
      .aggregate(pipeline)
      .toArray()) as Message[];
    return aggr[0];
  }

  ftpFolderUploadsCount(): Promise<number> {
    const filter = {
      'data.operation': 'add',
      'data.path.0': { $exists: 1 },
    };
    return this.collection.countDocuments(filter);
  }

  async add(msg: Message): Promise<ObjectId> {
    const { insertedId } = await this.collection.insertOne(msg);
    const n = new SystemNotification({
      id: insertedId,
      operation: Systemoperations.MESSAGE_ADDED,
    });
    this.notifications.notify(n);
    return insertedId;
  }

  postMessage(msg: Message): Observable<ObjectId> {
    return from(this.add(msg));
  }

  async markAs(
    prop: 'seenBy' | 'deletedBy',
    user: string,
    filter: { _id?: ObjectId } = {},
  ): Promise<number> {
    const resp = await this.collection.updateMany(filter, {
      $addToSet: {
        [prop]: user,
      },
    });
    return resp.modifiedCount;
  }

  private pipeline(
    to: Date,
    modules: SystemModules[],
    username: string,
  ): Record<string, any>[] {
    let pipeline: Record<string, any>[] = [
      {
        $match: {
          timestamp: {
            $lte: to,
          },
          deletedBy: {
            $ne: username,
          },
        },
      },
      {
        $sort: {
          timestamp: -1,
        },
      },
      {
        $addFields: {
          seen: {
            $in: [username, '$seenBy'],
          },
          deleted: {
            $in: [username, '$deletedBy'],
          },
        },
      },
      {
        $project: {
          seenBy: 0,
          deletedBy: 0,
        },
      },
      {
        $lookup: {
          from: 'customers',
          let: {
            folder: { $arrayElemAt: ['$data.path', 0] },
            operation: '$data.operation',
            disabled: '$disabled',
          },
          pipeline: [
            {
              $match: {
                'ftpUserData.folder': { $type: 'string' },
                disabled: { $ne: true },
                $expr: {
                  $and: [
                    { $eq: ['$$folder', '$ftpUserData.folder'] },
                    { $eq: ['$$operation', 'add'] },
                  ],
                },
              },
            },
            {
              $project: {
                customerName: 1,
                code: 1,
                folder: '$$folder',
              },
            },
          ],
          as: 'data.ftpUsers',
        },
      },
    ];
    if (modules.length > 0) {
      pipeline = [
        {
          $match: {
            module: { $in: modules },
          },
        },
        ...pipeline,
      ];
    }
    return pipeline;
  }
}
