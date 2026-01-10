import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule, // Import Prisma to access database
    PassportModule, // Import Passport for authentication

    // Configure JWT module
    JwtModule.register({
      // Secret key used to sign tokens
      // IMPORTANT: In production, use environment variable!
      secret: process.env.JWT_SECRET || 'your-secret-key-change-this',

      // Token expiration time
      signOptions: {
        expiresIn: '24h', // Token valid for 24 hours
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService], // Export so other modules can use AuthService
})
export class AuthModule {}
