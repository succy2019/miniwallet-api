import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// DTO = Data Transfer Object
// This defines what data we need when someone tries to register
export class RegisterDto {
  @IsString() // Must be text
  @IsNotEmpty() // Cannot be empty
  username: string;

  @IsEmail() // Must be a valid email format
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @MinLength(8) // Password must be at least 8 characters
  @IsNotEmpty()
  password: string;
}
