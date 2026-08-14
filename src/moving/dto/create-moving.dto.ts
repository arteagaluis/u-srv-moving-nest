import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateMovingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  origin!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  destination!: string;
}
