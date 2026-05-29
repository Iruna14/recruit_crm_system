import { useEffect, useState } from "react";
import api from "../api";

function Dashboard() {
  const [stats, setStats] = useState({
    recruits: 0,
    positions: 0,
    applications: 0,
    highMatches: 0
  });

  const [latestRecruits, setLatestRecruits] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const statsResponse = await api.get("/dashboard/stats");
      const recruitsResponse = await api.get("/dashboard/latest-recruits");

      setStats(statsResponse.data);
      setLatestRecruits(recruitsResponse.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження головної сторінки");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Головна панель</h2>
          <p>Короткий огляд роботи CRM-системи</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Рекрути</span>
          <strong>{stats.recruits}</strong>
          <p>Усі кандидати в системі</p>
        </div>

        <div className="stat-card">
          <span>Активні посади</span>
          <strong>{stats.positions}</strong>
          <p>Відкриті потреби частин</p>
        </div>

        <div className="stat-card">
          <span>Активні заявки</span>
          <strong>{stats.applications}</strong>
          <p>Очікують розгляду</p>
        </div>

        <div className="stat-card">
          <span>Висока відповідність</span>
          <strong>{stats.highMatches}</strong>
          <p>80% і більше</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h3>Останні додані рекрути</h3>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ПІБ</th>
              <th>Телефон</th>
              <th>Місто</th>
              <th>Бажана посада</th>
              <th>Рекрутер</th>
              <th>Статус</th>
            </tr>
          </thead>

          <tbody>
            {latestRecruits.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-cell">
                  Даних поки немає
                </td>
              </tr>
            ) : (
              latestRecruits.map((recruit) => (
                <tr key={recruit.id}>
                  <td>{recruit.full_name}</td>
                  <td>{recruit.phone || "—"}</td>
                  <td>{recruit.city || "—"}</td>
                  <td>{recruit.desired_position || "—"}</td>
                  <td>{recruit.recruiter_name || "—"}</td>
                  <td>
                    <span className={`status status-${recruit.profile_status}`}>
                      {recruit.profile_status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;