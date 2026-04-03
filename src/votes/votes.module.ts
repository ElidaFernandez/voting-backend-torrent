import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vote } from './vote.entity';
import { Student } from '../students/student.entity';
import { VotesService } from './votes.service';
import { VotesController } from './votes.controller';
import { ElectionModule } from '../election/election.module';

@Module({
  imports: [TypeOrmModule.forFeature([Vote, Student]), ElectionModule],
  controllers: [VotesController],
  providers: [VotesService],
})
export class VotesModule {}
