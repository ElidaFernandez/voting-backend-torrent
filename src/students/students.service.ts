import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './student.entity';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentsRepository: Repository<Student>,
  ) {}

  async findByDni(dni: string): Promise<Student> {
    const student = await this.studentsRepository.findOne({
      where: { dni },
    });

    if (!student) {
      throw new NotFoundException('Alumno no encontrado');
    }

    return student;
  }
}
