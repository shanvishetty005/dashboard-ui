import React from "react";

const Sidebar = ({ setActivePage }) => {
  return (
    <div style={{
      width: "220px",
      background: "#111",
      color: "white",
      height: "100vh",
      padding: "20px"
    }}>
      <h2>Menu</h2>

      <p onClick={() => setActivePage("visualization")} style={{ cursor: "pointer" }}>
        Visualization
      </p>

      <p onClick={() => setActivePage("status")} style={{ cursor: "pointer" }}>
        Status
      </p>

      <p onClick={() => setActivePage("alert")} style={{ cursor: "pointer" }}>
        Alert
      </p>
    </div>
  );
};

export default Sidebar;