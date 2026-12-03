import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface AuthUser {
  id: number;
  role: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const user = ctx.switchToHttp().getRequest().user;
    return { id: user.userId ?? user.sub ?? user.id, role: user.role };
  },
);
