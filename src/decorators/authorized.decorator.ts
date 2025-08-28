import { $Enums } from '../../generated/prisma';
import ROLES = $Enums.ROLES;
import { applyDecorators, UseGuards } from '@nestjs/common';
import { Roles } from './roles.decorator';
import { RolesGuard } from '../guards/roles.guard';
import { AuthGuard } from '../guards/auth.guard';

export const Authorization = (...roles: ROLES[]) => {
  console.log('Authorization decorator called with roles:', roles);

  if (roles.length === 0) {
    console.log('No roles provided');
    return applyDecorators(UseGuards(AuthGuard));
  }

  console.log('Applying guards with roles:', roles);
  return applyDecorators(Roles(...roles), UseGuards(AuthGuard, RolesGuard));
};
