import { LoginData } from '../auth.types.ts';
import { IsEmail, IsNotEmpty } from 'class-validator';

class LoginUserDto implements LoginData {
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsNotEmpty()
    password!: string;
}

export default LoginUserDto;
