import React from "react";

import {
  IconLayoutDashboard,
  IconActivityHeartbeat,
  IconAlertTriangle,
  IconFileCode,

} from "@tabler/icons-react";

import { motion } from "framer-motion";


  const Sidebar = ({
  setActivePage,
  open,
  setOpen,
}) => {

  const links = [
    {
      label: "Visualization",
      page: "visualization",
      icon: <IconLayoutDashboard size={22} />,
    },
    {
      label: "Status",
      page: "status",
      icon: <IconActivityHeartbeat size={22} />,
    },
    {
      label: "Alert",
      page: "alert",
      icon: <IconAlertTriangle size={22} />,
    },

    {
  label: "Rules",
  page: "rules",
  icon: <IconFileCode size={22} />,
},

    
  ];

  return (
    <motion.div
  onMouseEnter={() => setOpen(true)}
  onMouseLeave={() => setOpen(false)}
  animate={{
    width: open ? 240 : 80,
  }}
  transition={{
    duration: 0.3,
  }}
      className="
fixed
left-0
top-0
h-screen
bg-gradient-to-b
from-[#0b1220]
via-[#071028]
to-[#020817]
border-r
border-cyan-500/10
backdrop-blur-xl
flex
flex-col
text-white
shadow-[0_0_40px_rgba(0,255,255,0.05)]
z-50
"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-cyan-500/10">
        {open && (
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-bold"
          >
            Dashboard
          </motion.h1>
        )}
      </div>

      {/* Links */}
      <div className="flex flex-col gap-3 p-4">
        {links.map((link, idx) => (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            key={idx}
            onClick={() => setActivePage(link.page)}
            className="flex items-center gap-4 rounded-xl p-3 hover:bg-neutral-800 transition-all duration-300"
          >
            <div className="text-cyan-400 group-hover:text-cyan-300 transition">
              {link.icon}
            </div>

            {open && (
              <span className="text-sm font-medium">
                {link.label}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-cyan-500/10 p-4">
        {open && (
          <div className="flex items-center gap-3">
            <img
              src="https://i.pravatar.cc/100"
              alt="profile"
              className="h-10 w-10 rounded-full"
            />

            <div>
              <p className="text-sm font-medium">
                Admin
              </p>

              <p className="text-xs text-neutral-400">
                Surveillance System
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Sidebar; 
