import { Router } from 'express';
import { validateDto } from '../../common/middleware/validate-dto.ts';
import CreateUserDto from '../users/dto/create-user.dto.ts';
import AuthController from './auth.controller.ts';
import LoginUserDto from './dto/login-user.dto.ts';
import { authenticate, checkBlacklist } from '../../common/middleware/auth.ts';

const authRouter = Router();

authRouter.post(
    '/register',
    validateDto(CreateUserDto, (dto) => {
        dto.name = dto.name.trim();
        dto.email = dto.email.toLowerCase();
        return dto;
    }),
    AuthController.register,
);

authRouter.post(
    '/login',
    validateDto(LoginUserDto, (dto) => {
        dto.email = dto.email.toLowerCase();
        return dto;
    }),
    AuthController.login,
);

authRouter.post('/logout', checkBlacklist, authenticate, AuthController.logout);

authRouter.get('/me', checkBlacklist, authenticate, AuthController.getUser);

export default authRouter;
