import { NavLink } from 'react-router-dom';

export interface ItemMenu {
    rotulo: string;
    caminho: string;
    icone: string;
}

interface SidebarProps {
    itens: ItemMenu[];
}

export default function Sidebar({ itens }: SidebarProps) {
    return (
        <aside className="bg-dark text-white p-3 min-vh-100" style={{ width: 240 }}>
            <h5 className="mb-4">
                <i className="bi bi-mortarboard-fill me-2" />
                BancaTCC
            </h5>
            <nav className="nav nav-pills flex-column gap-1">
                {itens.map((item) => (
                    <NavLink
                        key={item.caminho}
                        to={item.caminho}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : 'text-white'}`}
                    >
                        <i className={`bi ${item.icone} me-2`} />
                        {item.rotulo}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
