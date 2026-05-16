import { IHttpService } from "@/modules/common/model";
import { httpService } from "@/modules/common/services/http.service";
import { RegisterTokenDTO } from "../models/notification.dto";
import { INotificationRepository } from "../models";

class NotificationRepository implements INotificationRepository {

  constructor(private readonly http: IHttpService) {}

  registerToken:(dto: RegisterTokenDTO) => Promise<void> = async (dto) => {
    console.log({dto})
    await this.http.post('/notification/register-device', dto);
  }

}

export const notificationRepository = new NotificationRepository(httpService);
