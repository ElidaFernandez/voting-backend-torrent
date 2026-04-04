import { IsString, IsIn } from 'class-validator';

export class CreateVoteDto {
  @IsString()
  dni: string;

  @IsString()
  @IsIn(['Lista 10', 'Lista 15'])
  option: string;
}
