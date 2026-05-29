import { NavLink, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../utils/auth';

function Navbar() {
    const navigate = useNavigate();
    const user = getUser();
    const role = user?.role;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // ===== ПРАВА ДОСТУПУ =====

    const canSeeOrganizations = role === "admin";

    const canSeeUsers = ["admin", "organization_manager"].includes(role);

    const canSeeSkills = ["admin", "organization_manager", "back_office_manager"].includes(role);

    const canSeeAudit = role === "admin";

    const canSeePositionsCatalog = [
        "admin",
        "organization_manager",
        "back_office_manager"
    ].includes(role);

    const canSeeRecruits = [
        "admin",
        "organization_manager",
        "front_office_recruiter",
        "back_office_manager",
        "psychologist",
        "tcc_worker",
        "military_unit_worker"
    ].includes(role);

    const canSeeApplications = [
        "admin",
        "organization_manager",
        "front_office_recruiter",
        "back_office_manager",
        "tcc_worker",
        "military_unit_worker"
    ].includes(role);

    const canSeeScreening = [
        "admin",
        "organization_manager",
        "front_office_recruiter",
        "back_office_manager",
        "psychologist",
        "tcc_worker",
        "military_unit_worker"
    ].includes(role);

    const canSeePositions = [
        "admin",
        "organization_manager",
        "military_unit_worker",
        "front_office_recruiter",
        "back_office_manager",
        "tcc_worker"
    ].includes(role);

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h2>Recruit CRM</h2>
                <p>Рекрутингова система</p>
            </div>

            <nav className="sidebar-menu">

                <NavLink to="/dashboard">Dashboard</NavLink>

                {canSeePositionsCatalog && (
                    <NavLink to="/military-position-catalog">
                        Довідник посад
                    </NavLink>
                )}

                {canSeeOrganizations && (
                    <NavLink to="/organizations">Організації</NavLink>
                )}

                {canSeeUsers && (
                    <NavLink to="/users">Користувачі</NavLink>
                )}

                {canSeeRecruits && (
                    <NavLink to="/recruits">Рекрути</NavLink>
                )}

                {canSeePositions && (
                    <NavLink to="/positions">Посади</NavLink>
                )}

                {canSeeApplications && (
                    <NavLink to="/applications">Заявки</NavLink>
                )}

                {canSeeScreening && (
                    <NavLink to="/screening">Скринінг</NavLink>
                )}

                {canSeeAudit && (
                    <NavLink to="/audit">Журнал дій</NavLink>
                )}
            </nav>

            <div className="sidebar-user">
                <p>{user?.full_name || 'Користувач'}</p>
                <span>{user?.role || '-'}</span>
                <button onClick={handleLogout}>Вийти</button>
            </div>
        </aside>
    );
}

export default Navbar;