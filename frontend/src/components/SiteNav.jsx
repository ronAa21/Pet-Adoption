import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../Axios";
import PawLoader from "./PawLoader";

const links = [
  { path: "/swipe", label: "Find Pets", message: "Taking you home…" },
  { path: "/your-pets", label: "Your Pets", message: "Checking on your pets…" },
  { path: "/notifications", label: "Notifications", shortLabel: "Alerts", message: "Fetching your notifications…", badge: true },
  { path: "/profile", label: "Profile", message: "Fetching your profile…" },
];

function SiteNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loadingMessage, setLoadingMessage] = useState(null);
  const [unread, setUnread] = useState(0);

  // Refresh the red dot whenever the page changes
  useEffect(() => {
    let active = true;
    api.get("/pet/notifications/count")
      .then((res) => { if (active) setUnread(res.data.count || 0); })
      .catch(() => {});
    return () => { active = false; };
  }, [pathname]);

  // Notifications page fires this after marking everything as seen
  useEffect(() => {
    const refresh = () => {
      api.get("/pet/notifications/count")
        .then((res) => setUnread(res.data.count || 0))
        .catch(() => {});
    };
    window.addEventListener("pawmatch:notifications-seen", refresh);
    return () => window.removeEventListener("pawmatch:notifications-seen", refresh);
  }, []);

  function goTo(e, link) {
    e.preventDefault();
    if (loadingMessage || pathname === link.path) return;
    setLoadingMessage(link.message);
    setTimeout(() => {
      navigate(link.path);
      // SiteNav stays mounted across tab routes, so clear the loader after navigating
      setLoadingMessage(null);
    }, 900);
  }

  if (loadingMessage) {
    return <PawLoader message={loadingMessage} />;
  }

  return (
    <nav className="site-nav">
      <a className="site-logo" href="/swipe" onClick={(e) => goTo(e, links[0])}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <ellipse cx="50" cy="68" rx="26" ry="22" />
          <ellipse cx="16" cy="44" rx="11" ry="15" />
          <ellipse cx="37" cy="22" rx="11" ry="15" />
          <ellipse cx="63" cy="22" rx="11" ry="15" />
          <ellipse cx="84" cy="44" rx="11" ry="15" />
        </svg>
        <span>Paw<b>Match</b></span>
      </a>
      <div className="site-links">
        {links.map((link) => (
          <a
            key={link.path}
            href={link.path}
            aria-current={pathname === link.path ? "page" : undefined}
            onClick={(e) => goTo(e, link)}
          >
            <span className="site-label-full">{link.label}</span>
            <span className="site-label-short">{link.shortLabel || link.label}</span>
            {link.badge && unread > 0 && (
              <span className="site-dot" aria-label={`${unread} unread notifications`} />
            )}
          </a>
        ))}
      </div>
    </nav>
  );
}

export default SiteNav;
