import { IsEnum, IsNotEmpty } from 'class-validator';
import { Role } from '../../../common/types/index.ts';

class ChangeUserRoleDto {
    @IsEnum(Role)
    @IsNotEmpty()
    role!: Role;
}

export default ChangeUserRoleDto;
