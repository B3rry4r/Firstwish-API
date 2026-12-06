import { Module } from "@nestjs/common";
import { NoticesModule } from "../notices/notices.module";
import { PublicWishesModule } from "../public-wishes/public-wishes.module";
import { TeamDatesController } from "./team-dates.controller";
import { TeamDatesService } from "./team-dates.service";

/** G9: the team link seven days before a person's date, and the approve step the day before. */
@Module({
  imports: [NoticesModule, PublicWishesModule],
  controllers: [TeamDatesController],
  providers: [TeamDatesService],
  exports: [TeamDatesService],
})
export class TeamDatesModule {}
