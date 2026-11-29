import { IsString, Matches, Length, IsOptional, IsEmail } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RequestOtpDto {
  @ApiPropertyOptional({ example: "+919876543210", description: "Indian mobile number (E.164)" })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({ example: "merchant@patilsabji.com", description: "Registered merchant email" })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: "merchant@patilsabji.com or +919823011223" })
  @IsOptional()
  @IsString()
  identifier?: string;

  @ApiPropertyOptional({ example: "MERCHANT", description: "Optional portal origin for strict role/account gating" })
  @IsOptional()
  @IsString()
  portal?: string;
}

export class VerifyOtpDto {
  @ApiPropertyOptional({ example: "+919876543210" })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({ example: "merchant@patilsabji.com" })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: "merchant@patilsabji.com or +919823011223" })
  @IsOptional()
  @IsString()
  identifier?: string;

  @ApiPropertyOptional({ example: "challenge-1795541256" })
  @IsOptional()
  @IsString()
  challengeId?: string;

  @ApiProperty({ example: "123456", description: "6-digit OTP" })
  @IsString()
  @Length(6, 6)
  otp!: string;

  @ApiPropertyOptional({ example: "MERCHANT", description: "Optional portal origin for strict role/account gating" })
  @IsOptional()
  @IsString()
  portal?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ example: "eyJhbGciOi..." })
  @IsString()
  refreshToken!: string;
}
