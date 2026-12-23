import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// @User() — mengambil user yang sudah diverifikasi JwtStrategy dari request.
export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
