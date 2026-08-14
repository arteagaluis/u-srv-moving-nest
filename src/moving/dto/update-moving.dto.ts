import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateMovingDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  origin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  destination?: string;
}
