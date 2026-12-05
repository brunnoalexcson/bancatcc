import type { PerfilUsuario, Usuario } from '../models/Usuario';
import { alunoService } from './alunoService';
import { professorService } from './professorService';
import { usuarioService } from './usuarioService';

export interface Sessao {
    usuario: Usuario;
    alunoId: number;
    professorId: number;
}

const CHAVE = 'bancatcc:sessao';

const rotasIniciais: Record<PerfilUsuario, string> = {
    ALUNO: '/meu-tcc',
    PROFESSOR: '/orientandos',
    COORDENADOR: '/agenda'
};

export const authService = {
    entrar: (email: string, senha: string) =>
        usuarioService.buscarPorEmailESenha(email, senha).then((usuarios) => {
            const usuario = usuarios[0];
            if (!usuario || !usuario.ativo) {
                throw new Error('E-mail ou senha inválidos.');
            }
            return Promise.all([
                alunoService.buscarPorUsuario(usuario.id),
                professorService.buscarPorUsuario(usuario.id)
            ]).then(([alunos, professores]) => {
                const sessao: Sessao = {
                    usuario: { ...usuario, senha: '' },
                    alunoId: alunos.length > 0 ? alunos[0].id : 0,
                    professorId: professores.length > 0 ? professores[0].id : 0
                };
                localStorage.setItem(CHAVE, JSON.stringify(sessao));
                return sessao;
            });
        }),
    sessao: (): Sessao | null => {
        const texto = localStorage.getItem(CHAVE);
        return texto ? (JSON.parse(texto) as Sessao) : null;
    },
    sair: () => localStorage.removeItem(CHAVE),
    rotaInicial: (perfil: PerfilUsuario) => rotasIniciais[perfil]
}
