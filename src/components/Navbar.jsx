import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [role, setRole] = useState(localStorage.getItem("role"));
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorageChange = () => {
      setRole(localStorage.getItem("role"));
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-lg p-3">
      <div className="container-fluid">
        <Link to="/" className="navbar-brand brand-name fw-bold text-primary fs-2">
          Magpii
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav text-uppercase fw-semibold align-items-center">
            <li className="nav-item">
              <Link className="nav-link text-white px-3 py-2 rounded" to="/">
                Home
              </Link>
            </li>

            {/* ---------- Logged-in Navbar ---------- */}
            {role ? (
              <>
                {role === "Admin" && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/users">
                        User Management
                      </Link>
                      </li>
                      <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/roomss">
                        Booking Management
                      </Link>
                    
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/rooms">
                        Meeting Room Management
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/today-meetings">
                        Todays Meetings
                      </Link>
                    </li>
                    
                  </>
                )}

                {role === "Employee" && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/roomss">
                        Booking Management
                      </Link>
                    </li>
                    <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2 rounded" to="/mybookings">
                    My Bookings
                   </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white px-3 py-2 rounded" to="/today-meetings">
                        Todays Meetings
                      </Link>
                    </li>
                    
                  </>
                )}

                <li className="nav-item">
                  <button
                    className="btn btn-outline-primary ms-3 fw-semibold"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              /* ---------- Public Navbar (Not Logged In) ---------- */
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2 rounded" to="/login">
                    Login
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
