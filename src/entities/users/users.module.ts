import {
  forwardRef,
  Inject,
  Module,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { NotificationsModule } from '../../notifications/notifications.module.js';
import { SessionModule } from '../../session/session.module.js';
import { UsersDaoService } from './dao/users-dao.service.js';
import { provideUsersCollection } from './dao/users.provider.js';
import { UsersFirestoreService } from './users-firestore.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import {
  SystemNotification,
  Systemoperations,
} from '../../notifications/index.js';

@Module({
  imports: [NotificationsModule, SessionModule],
  providers: [
    provideUsersCollection,
    UsersService,
    UsersDaoService,
    UsersFirestoreService,
  ],
  exports: [UsersService],
  controllers: [UsersController],
})
export class UsersModule implements OnApplicationBootstrap {
  constructor(
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    private usersService: UsersService,
  ) {}

  onApplicationBootstrap() {
    this.usersService.watchDocumentUpdates().subscribe((user) => {
      const n = new SystemNotification({
        operation: Systemoperations.USER_UPDATED,
        id: user.username,
      });
      this.notificationsService.notify(n);
    });
  }
}
