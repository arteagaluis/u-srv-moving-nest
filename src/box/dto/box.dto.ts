import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateBoxDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description!: string;
}

export class UpdateBoxDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description?: string;
}
