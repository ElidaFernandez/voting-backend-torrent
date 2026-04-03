import { Controller, Get, Param } from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get('dni/:dni')
  async findByDni(@Param('dni') dni: string) {
    return this.studentsService.findByDni(dni);
  }
}
