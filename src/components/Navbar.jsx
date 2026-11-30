import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dispararTour } from '../tour/TourBoot';
import { TOUR_PUBLICO } from '../tour/sipanTour';

const linkClass = ({ isActive }) =>
  `nav-link px-2 px-xl-3 text-nowrap ${isActive ? 'active fw-semibold' : ''}`;

export default function Navbar() {
  const { autenticado, sair } = useAuth();
  const navigate = useNavigate();

  return (
    <nav
      className="navbar navbar-expand-xl navbar-light shadow-sm"
      style={{ backgroundColor: '#16744a' }}
    >
      <div className="container-fluid px-3 px-xl-4">
        <NavLink id="tour-publico-logo" className="navbar-brand fw-bold fs-5 me-2 me-xl-3" to="/">
          <img
            src="/logo-apac.png"
            alt="Logo APAC"
            style={{ height: 40 }}
            className="me-2"
          />
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navPublicContent"
          aria-controls="navPublicContent"
          aria-expanded="false"
          aria-label="Alternar navegação"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navPublicContent">
          <ul id="tour-publico-menu" className="navbar-nav me-auto flex-xl-nowrap gap-xl-1">
            <li className="nav-item">
              <NavLink end to="/" className={linkClass} style={{ color: 'white' }}>
                Quem somos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/animais" className={linkClass} style={{ color: 'white' }}>
                Animais
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/adocao" className={linkClass} style={{ color: 'white' }}>
                Quero Adotar
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/termo" className={linkClass} style={{ color: 'white' }}>
                Assinar Termo
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/doacoes" className={linkClass} style={{ color: 'white' }}>
                Doações
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/campanhas" className={linkClass} style={{ color: 'white' }}>
                Campanhas
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/publico/contato" className={linkClass} style={{ color: 'white' }}>
                Contato
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-xl-row align-items-xl-center gap-2 ms-xl-3 mt-3 mt-xl-0 flex-shrink-0">
            <form id="tour-publico-busca" className="d-flex" role="search">
              <input
                className="form-control form-control-sm"
                type="search"
                placeholder="Pesquisar..."
                aria-label="Pesquisar"
                style={{ width: 160 }}
              />
            </form>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                title="Iniciar tour guiado"
                onClick={() => dispararTour({ group: TOUR_PUBLICO, force: true })}
              >
                Tour
              </button>
              <button
                id="tour-publico-entrar"
                type="button"
                className="btn btn-light btn-sm flex-shrink-0"
                onClick={async () => {
                  if (autenticado) {
                    await sair();
                    navigate('/');
                    return;
                  }
                  navigate('/login');
                }}
              >
                {autenticado ? 'Sair' : 'Entrar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
