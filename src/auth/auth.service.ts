import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

/**
 * Authentication Service
 * Handles user registration, login, and token generation
 */
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService, // Database service
    private jwtService: JwtService, // JWT token service
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, phone, password, username } = registerDto;

    // Step 1: Check if user already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: email }, { phone: phone }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Email or phone already exists');
    }

    // Step 2: Hash the password
    // bcrypt is a one-way encryption - you can't reverse it
    // The '10' is the salt rounds (higher = more secure but slower)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 3: Create the user in database
    const user = await this.prisma.user.create({
      data: {
        username,
        email,
        phone,
        password: hashedPassword, // Store hashed password, never plain text!
      },
    });

    // Step 4: Generate JWT token
    const token = this.generateToken(user.id, user.email);

    // Step 5: Return user and token (don't send password back!)
    const { password: _, ...userWithoutPassword } = user;

    return {
      message: 'Registration successful',
      user: userWithoutPassword,
      access_token: token,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Step 1: Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.email);

    // Step 4: Return user and token
    const { password: _, ...userWithoutPassword } = user;

    return {
      message: 'Login successful',
      user: userWithoutPassword,
      access_token: token,
    };
  }

  private generateToken(userId: string, email: string): string {
    const payload = {
      sub: userId, // 'sub' is JWT standard for user identifier
      email: email,
    };

    return this.jwtService.sign(payload);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      // Include related data if needed
      include: {
        wallets: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  async validateUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
}

}