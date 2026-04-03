import { Controller, Get, Post } from '@nestjs/common';
import { ElectionService } from './election.service';

@Controller('election')
export class ElectionController {
  constructor(private readonly electionService: ElectionService) {}

  @Get()
  getElection() {
    return this.electionService.getElection();
  }

  @Post('open')
  openElection() {
    return this.electionService.openElection();
  }

  @Post('close')
  closeElection() {
    return this.electionService.closeElection();
  }

  @Post('reset')
  resetElection() {
    return this.electionService.resetElection();
  }
}
