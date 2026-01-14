export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export class User {
  /* ===========================
   * Identificación
   * =========================== */
  id: number;

  /* ===========================
   * Datos personales
   * =========================== */
  email: string;
  nombre: string;

  /* ===========================
   * Seguridad
   * =========================== */
  password: string;        // se guardará hasheado
  role: UserRole;          // para Guards
  isActive: boolean;       // para bloquear acceso

  /* ===========================
   * Auditoría
   * =========================== */
  createdAt: Date;
}
