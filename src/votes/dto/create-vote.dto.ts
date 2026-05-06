import { IsIn, IsString } from 'class-validator';

export class CreateVoteDto {
  @IsString()
  dni: string;

  @IsString()
  @IsIn([
    'Lista N°1 Ayelen Ponce (presidente)',
    'Lista N°7 Paredes Priscila (presidente)',
    'Lista N°10 Carolina Grachot (presidente)',
  ])
  option: string;
}
