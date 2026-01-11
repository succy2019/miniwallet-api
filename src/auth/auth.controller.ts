import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard) // This makes the route protected
  async getProfile(@Request() req) {
    // req.user is automatically populated by JwtAuthGuard
    // It contains the user data from the validated JWT token
    return this.authService.getProfile(req.user.id);
  }

  @Get('validate') 
  @UseGuards(JwtAuthGuard)
  async validateUser(@Request() req) {
    return this.authService.validateUserById(req.user.id);
  }
}
