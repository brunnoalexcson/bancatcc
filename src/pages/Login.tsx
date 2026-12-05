import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { authService } from '../services/authService';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erros, setErros] = useState<Record<string, string>>({});
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);

    function entrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const novosErros: Record<string, string> = {};
        if (!email.trim()) {
            novosErros.email = 'Informe o e-mail.';
        }
        if (!senha) {
            novosErros.senha = 'Informe a senha.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        setEnviando(true);
        setErro('');
        authService.entrar(email.trim(), senha)
            .then((sessao) => navigate(authService.rotaInicial(sessao.usuario.perfil)))
            .catch((e: Error) => setErro(e.message))
            .finally(() => setEnviando(false));
    }

    return (
        <div className="container min-vh-100 d-flex align-items-center justify-content-center">
            <div className="row w-100 justify-content-center">
                <div className="col-sm-8 col-md-6 col-lg-4">
                    <h2 className="text-center mb-4">
                        <i className="bi bi-mortarboard-fill me-2" />
                        BancaTCC
                    </h2>
                    <Card title="Entrar">
                        {erro && <Alert variant="danger">{erro}</Alert>}
                        <form onSubmit={entrar} noValidate>
                            <Input
                                label="E-mail"
                                name="email"
                                type="email"
                                value={email}
                                onChange={(evento) => setEmail(evento.target.value)}
                                placeholder="Digite seu email"
                                error={erros.email}
                            />
                            <Input
                                label="Senha"
                                name="senha"
                                type="password"
                                value={senha}
                                onChange={(evento) => setSenha(evento.target.value)}
                                placeholder="Digite sua senha"
                                error={erros.senha}
                            />
                            <div className="d-grid">
                                <Button type="submit" disabled={enviando}>
                                    {enviando ? 'Entrando...' : 'Entrar'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                    <p className="text-center mt-3">
                        Não tem conta? <Link to="/cadastro">Criar conta</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}