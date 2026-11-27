import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Public, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { QueryUsersDto, RegisterUserDto, UpdateUserDto } from './dto/user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** #1 Retrieve all user accounts (paginated, filter by role) - Admin only */
  @Get()
  @Roles(Role.ADMIN)
  findAll(@Query() query: QueryUsersDto) {
    return this.usersService.findAll(query);
  }

  /** #2 Retrieve one user account - Owner or Admin */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() me: AuthUser) {
    return this.usersService.findOne(id, me);
  }

  /** #3 Register a new passenger account - Public */
  @Post()
  @Public()
  register(@Body() dto: RegisterUserDto) {
    return this.usersService.register(dto);
  }

  /** #4 Update selected profile fields of a user - Owner or Admin */
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto, @CurrentUser() me: AuthUser) {
    return this.usersService.update(id, dto, me);
  }

  /** #5 Deactivate (remove) a user account - Admin only */
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  deactivate(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.deactivate(id);
  }
}
