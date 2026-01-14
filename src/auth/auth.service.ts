import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  /**
   * REGISTRO DE USUARIO
   * 1. Verifica que el email no exista
   * 2. Hashea la contraseña
   * 3. Crea el usuario (en el array)
   * 4. Retorna usuario sin contraseña (y opcionalmente token)
   *
   * ¿Algo más? ✅ Sí: asignar valores internos (role, isActive)
   */
  async register(registerDto: RegisterDto) {
    const { email, password, nombre,  } = registerDto;

    // 1) Verificar que el email no exista
    const existing = this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('El email ya está registrado');
    }

    // 2) Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3) Crear usuario con valores internos
    const createdUser = this.usersService.create({
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      nombre: nombre.trim(),
      role: UserRole.USER,
      isActive: true,
    });

    // 4) Retornar usuario sin contraseña
    const { password: _, ...safeUser } = createdUser;

    // (Opcional) Muchas guías retornan también token al registrar
    // Si tu guía NO pide token aquí, puedes quitar esto.
    const payload = {
    sub: safeUser.id,
    email: safeUser.email,
    nombre: `${safeUser.nombre}`,
    role: safeUser.role,
  };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      message: 'Usuario registrado correctamente',
      user: safeUser,
      access_token, // opcional, pero suele servir
    };
  }

  /**
   * LOGIN DE USUARIO
   * 1. Busca usuario por email
   * 2. Verifica contraseña
   * 3. Verifica que esté activo
   * 4. Genera token JWT
   * 5. Retorna token + usuario sin contraseña
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1) Buscar usuario por email
    const user = this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2) Verificar estado (bloqueado/inactivo)
    if (!user.isActive) {
      throw new UnauthorizedException('Usuario inactivo o bloqueado');
    }

    // 3) Verificar contraseña (bcrypt compare)
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 4) Generar token JWT
    const payload = {
    sub: user.id,
    email: user.email,
    nombre: `${user.nombre}`,
    role: user.role,
    };
    const access_token = await this.jwtService.signAsync(payload);

    // 5) Retornar token + datos del usuario sin contraseña
    const { password: _, ...safeUser } = user;

    return {
      message: 'Login exitoso',
      access_token,
      user: safeUser,
    };
  }

  /**
   * OBTENER PERFIL
   * Retorna información del usuario autenticado (sin contraseña)
   */
  getProfile(userId: number) {
    const user = this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const { password: _, ...safeUser } = user;
    return safeUser;
  }
}
