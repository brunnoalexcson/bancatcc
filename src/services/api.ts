const BASE_URL = 'http://localhost:3001';

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const config = {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    };
    let resp: Response;
    try {
        resp = await fetch(`${BASE_URL}${path}`, config);
    } catch (erro) {
        const ehBusca = !options.method;
        if (!ehBusca) {
            throw erro;
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        resp = await fetch(`${BASE_URL}${path}`, config);
    }
    if (!resp.ok) throw new Error(`Erro ${resp.status} em ${path}`);
    return resp.json() as Promise<T>;
}