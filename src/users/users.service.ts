import { Injectable } from '@nestjs/common';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private idCounter = 1;

  // ✅ Ahora acepta CreateUserDto (para el CRUD)
  // y también el objeto completo que usa AuthService
  create(userData: CreateUserDto | Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      id: this.idCounter++,
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      nombre: (userData as any).nombre?.trim() ?? '',
      role: (userData as any).role ?? UserRole.USER,
      isActive: (userData as any).isActive ?? true,
      createdAt: new Date(),
    };

    this.users.push(newUser);
    return newUser;
  }

  findByEmail(email: string): User | undefined {
    const normalizedEmail = email.trim().toLowerCase();
    return this.users.find((u) => u.email.trim().toLowerCase() === normalizedEmail);
  }

  findById(id: number): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  // ✅ métodos que el controller CRUD espera
  findAll(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...safeUser }) => safeUser);
  }

  findOne(id: number): Omit<User, 'password'> | undefined {
    const user = this.findById(id);
    if (!user) return undefined;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  update(id: number, updateUserDto: UpdateUserDto): Omit<User, 'password'> | undefined {
    const user = this.findById(id);
    if (!user) return undefined;

    // Actualiza solo lo que venga
    Object.assign(user, {
      ...updateUserDto,
      email: updateUserDto.email ? updateUserDto.email.trim().toLowerCase() : user.email,
      nombre: updateUserDto.nombre ? updateUserDto.nombre.trim() : user.nombre,
    });

    const { password, ...safeUser } = user;
    return safeUser;
  }

  remove(id: number): { deleted: boolean } {
    const before = this.users.length;
    this.users = this.users.filter((u) => u.id !== id);
    return { deleted: this.users.length < before };
  }
}
