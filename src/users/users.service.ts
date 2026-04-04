import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.ensureDefaultAdmin();
  }

  async ensureDefaultAdmin() {
    const username = 'admin';
    const password = '123456';

    const existing = await this.usersRepository.findOne({
      where: { username },
    });

    if (existing) return;

    const passwordHash = await bcrypt.hash(password, 10);

    const admin = this.usersRepository.create({
      username,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    });

    await this.usersRepository.save(admin);

    console.log('✅ Usuario ADMIN creado: admin / 123456');
  }

  async findByUsername(username: string) {
    return this.usersRepository.findOne({
      where: { username },
    });
  }

  async validateUser(username: string, password: string) {
    const user = await this.findByUsername(username);

    if (!user || !user.isActive) {
      return null;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);

    if (!ok) {
      return null;
    }

    return user;
  }
}
