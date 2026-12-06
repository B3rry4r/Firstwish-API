import { Module, OnModuleInit } from "@nestjs/common";
import { NoticesModule } from "../notices/notices.module";
import { PeopleModule } from "../people/people.module";
import { PublicWishesModule } from "../public-wishes/public-wishes.module";
import { PublicWishesService } from "../public-wishes/public-wishes.service";
import { NoticesService } from "../notices/notices.service";
import { StoredFilesModule } from "../stored-files/stored-files.module";
import { GatherFriendController, GatherOwnerController } from "./gather.controller";
import { GatherService } from "./gather.service";

/** The gather link (HS1): a friend adds one voice to a wish with no account; the owner sees each arrive, removes one, turns the link off. */
@Module({
  imports: [NoticesModule, PeopleModule, PublicWishesModule, StoredFilesModule],
  controllers: [GatherOwnerController, GatherFriendController],
  providers: [GatherService],
})
export class GatherModule implements OnModuleInit {
  constructor(private readonly gather: GatherService, private readonly links: PublicWishesService, private readonly notices: NoticesService) {}

  /** G8: the first opening of a wish tells each friend who asked (inside the opening's transaction; the mails go at once after it commits). */
  onModuleInit(): void {
    this.links.useOpened(async (tx, wishId, at) => {
      const ids = await this.gather.openedMails(tx, wishId, at);
      return async () => { for (const id of ids) await this.notices.deliverNow(id); };
    });
  }
}
