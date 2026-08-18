import { IsBoolean, IsEmail, IsOptional, IsString, IsUrl, MaxLength, ValidateIf } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional() @IsString() @MaxLength(120)
  pharmacyName?: string;

  @IsOptional() @IsString() @MaxLength(120)
  locationLabel?: string;

  @IsOptional() @IsString() @MaxLength(300)
  footerTagline?: string;

  @IsOptional() @IsString() @MaxLength(40)
  phone?: string;

  /** Blank is allowed and means "not confirmed yet"; anything else must be valid. */
  @IsOptional() @ValidateIf((_, value) => value !== '') @IsEmail({}, { message: 'email must be a valid address' })
  email?: string;

  @IsOptional() @IsString() @MaxLength(240)
  addressLine?: string;

  @IsOptional() @ValidateIf((_, value) => value !== '') @IsUrl({ require_protocol: true }, { message: 'portalUrl must start with https://' })
  portalUrl?: string;

  @IsOptional() @IsString() @MaxLength(240)
  mapQueryFallback?: string;

  @IsOptional() @IsBoolean()
  showReviewBanner?: boolean;

  @IsOptional() @IsString() @MaxLength(300)
  reviewBannerText?: string;

  @IsOptional() @IsBoolean()
  stickyMobileBar?: boolean;

  @IsOptional() @IsString() @MaxLength(240)
  holidayNote?: string;

  @IsOptional() @IsString() @MaxLength(240)
  copyrightLine?: string;
}
