import { Module } from '@nestjs/common';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';
import { NotificationsModule } from '../notifications/index.js';
import { provideMessagesCollection } from './messages-collection.provider.js';

@Module({
  imports: [NotificationsModule],
  controllers: [MessagesController],
  providers: [MessagesService, provideMessagesCollection],
  exports: [MessagesService],
})
export class MessagesModule {}
