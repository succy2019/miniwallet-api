import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

// This defines what data we need when someone tries to login
export class LoginDto {
  @IsEmail() // Must be a valid email
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
