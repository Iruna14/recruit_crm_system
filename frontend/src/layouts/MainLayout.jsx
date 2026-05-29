import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  ListChecks,
  FileText,
  SearchCheck,
  Building2,
  UserCog,
  CalendarDays,
  HeartPulse,
  ShieldCheck,
  FolderOpen,
  History
} from "lucide-react";

const menuItems = [
  {
    path: "/dashboard",
    label: "Головна",
    icon: <LayoutDashboard size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "front_office_recruiter",
      "back_office_manager",
      "psychologist",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
  {
    path: "/recruits",
    label: "Рекрути",
    icon: <Users size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "front_office_recruiter",
      "back_office_manager",
      "psychologist",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
  {
    path: "/positions",
    label: "Посади",
    icon: <Briefcase size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "front_office_recruiter",
      "back_office_manager",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
  {
    path: "/skills",
    label: "Навички",
    icon: <ListChecks size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "back_office_manager"
    ]
  },
  {
    path: "/applications",
    label: "Заявки",
    icon: <FileText size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "front_office_recruiter",
      "back_office_manager",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
  {
    path: "/screening",
    label: "Скринінг",
    icon: <SearchCheck size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "front_office_recruiter",
      "back_office_manager",
      "psychologist",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
  {
    path: "/organizations",
    label: "Організації",
    icon: <Building2 size={20} />,
    roles: ["admin"]
  },
  {
    path: "/users",
    label: "Користувачі",
    icon: <UserCog size={20} />,
    roles: ["admin", "organization_manager"]
  },
  {
  path: "/interviews",
  label: "Співбесіди",
  icon: <CalendarDays size={20} />,
  roles: [
    "admin",
    "organization_manager",
    "back_office_manager",
    "military_unit_worker"
  ]
},
 {
  path: "/profiles",
  label: "Профілі",
  icon: <HeartPulse size={20} />,
  roles: [
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "psychologist",
    "tcc_worker",
    "military_unit_worker"
  ]
},
  {
    path: "/military-data",
    label: "Військовий облік",
    icon: <ShieldCheck size={20} />,
    roles: [
      "admin",
      "organization_manager",
      "tcc_worker",
      "military_unit_worker"
    ]
  },
 {
  path: "/recruit-extra",
  label: "Документи",
  icon: <FolderOpen size={20} />,
  roles: [
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "psychologist",
    "tcc_worker",
    "military_unit_worker"
  ]
},
  {
    path: "/audit",
    label: "Аудит",
    icon: <History size={20} />,
    roles: ["admin"]
  }
];

function MainLayout() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user?.role;

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">CRM</div>

          <div>
            <h2>Recruit CRM</h2>
            <p>система підбору</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {filteredMenuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>CRM рекрутингу</h1>
            <p>Пошук, фільтрація та підбір кандидатів під посади</p>
          </div>

          <div className="topbar-user">
            <div>
              <strong>{user.full_name || "Користувач"}</strong>
              <br />
              <span className="muted-text">
                {user.role || "роль не вказана"}
              </span>
            </div>

            <button className="logout-btn" onClick={logout}>
              Вийти
            </button>
          </div>
        </header>

        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default MainLayout;