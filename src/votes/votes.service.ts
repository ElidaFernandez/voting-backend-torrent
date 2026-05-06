import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vote } from './vote.entity';
import { Student } from '../students/student.entity';
import { CreateVoteDto } from './dto/create-vote.dto';
import { ElectionService } from '../election/election.service';

@Injectable()
export class VotesService implements OnApplicationBootstrap {
  private readonly logger = new Logger(VotesService.name);

  constructor(
    @InjectRepository(Vote)
    private readonly votesRepository: Repository<Vote>,

    @InjectRepository(Student)
    private readonly studentsRepository: Repository<Student>,

    private readonly electionService: ElectionService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    // Migración de datos: renombrar presidente de la Lista N°7
    // (idempotente: si ya está aplicada no actualiza filas)
    const result = await this.votesRepository
      .createQueryBuilder()
      .update(Vote)
      .set({ option: 'Lista N°7 Paredes Priscila (presidente)' })
      .where('option = :old', {
        old: 'Lista N°7 Facundo Molina (presidente)',
      })
      .execute();

    if (result.affected && result.affected > 0) {
      this.logger.log(
        `Migración Lista N°7: ${result.affected} voto(s) actualizado(s) al nuevo nombre.`,
      );
    }
  }

  async create(createVoteDto: CreateVoteDto): Promise<Vote> {
    const { dni, option } = createVoteDto;

    const election = await this.electionService.getElection();

    if (!election.isOpen) {
      throw new BadRequestException('La votación está cerrada');
    }

    const validOptions = [
      'Lista N°1 Ayelen Ponce (presidente)',
      'Lista N°7 Paredes Priscila (presidente)',
      'Lista N°10 Carolina Grachot (presidente)',
    ];

    if (!validOptions.includes(option)) {
      throw new BadRequestException('Opción inválida');
    }

    const student = await this.studentsRepository.findOne({
      where: { dni },
    });

    if (!student) {
      throw new NotFoundException('Alumno no encontrado');
    }

    if (!student.enabled) {
      throw new BadRequestException('Alumno no habilitado');
    }

    const existing = await this.votesRepository.findOne({
      where: {
        student: {
          id: student.id,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Ya votó');
    }

    const vote = this.votesRepository.create({
      student,
      option,
    });

    return this.votesRepository.save(vote);
  }

  async getResults(): Promise<Array<{ option: string; total: string }>> {
    return this.votesRepository
      .createQueryBuilder('vote')
      .select('vote.option', 'option')
      .addSelect('COUNT(*)', 'total')
      .groupBy('vote.option')
      .orderBy('total', 'DESC')
      .getRawMany();
  }

  async getStats() {
    const totalStudents = await this.studentsRepository.count({
      where: { enabled: true },
    });

    const totalVotes = await this.votesRepository.count();

    const participation =
      totalStudents === 0
        ? 0
        : Number(((totalVotes / totalStudents) * 100).toFixed(2));

    return {
      totalStudents,
      totalVotes,
      participation,
    };
  }
}
