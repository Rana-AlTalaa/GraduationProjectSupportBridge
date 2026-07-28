import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogIn } from "lucide-react";
import api from "../lib/api";
import { getHomeForRole, getSession } from "../lib/auth";

import logo from "../assets/lego.png";

const defaultLinks = [
  {
    id: 1,
    title: "الرئيسية",
    path: "/",
    type: "page",
  },
  {
    id: 2,
    title: "الأسئلة الشائعة",
    path: "/faq",
    type: "faq",
  },
  {
    id: 3,
    title: "الدعم الفني",
    path: "/contact",
    type: "page",
  },
];

const orderedLinks = (links = defaultLinks) => {
  const order = ["الدعم الفني", "الأسئلة الشائعة", "الرئيسية"];

  return [...links].sort((a, b) => {
    const aIndex = order.indexOf(a.title);
    const bIndex = order.indexOf(b.title);

    return (
      (aIndex === -1 ? order.length : aIndex) -
      (bIndex === -1 ? order.length : bIndex)
    );
  });
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const [activeLink, setActiveLink] = useState("الرئيسية");

  const [navbarData, setNavbarData] = useState({
    siteName: "جسر الدعم",

    logo: logo,

    links: orderedLinks(defaultLinks),
  });

  const [user, setUser] = useState(null);

  useEffect(() => {
    if (location.pathname === "/") {
      setActiveLink("الرئيسية");
    }

    if (location.pathname === "/contact") {
      setActiveLink("الدعم الفني");
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchNavbar = async () => {
      try {
        const res = await api.get("/public/navbar");

        if (res.data) {
          setNavbarData({
            siteName: res.data.siteName || "جسر الدعم",

            logo: res.data.logo || logo,

            links: orderedLinks(
              res.data.links?.length > 0 ? res.data.links : defaultLinks,
            ),
          });
        }
      } catch (error) {
        console.log(error);

      }
    };

    fetchNavbar();
  }, []);

  useEffect(() => {
    const { token, user: sessionUser } = getSession();

    if (!token) return;

    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");

        setUser(res.data.user);
      } catch (error) {
        console.log(error);
        setUser(sessionUser);
      }
    };

    fetchUser();
  }, []);

  const scrollToFaq = () => {
    navigate("/");

    setTimeout(() => {
      document.getElementById("faq")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  const handleLinkClick = (link) => {
    setMenuOpen(false);

    setActiveLink(link.title);

    if (link.type === "faq") {
      scrollToFaq();
      return;
    }

    navigate(link.path);
  };

  return (
    <>
      <nav
        className="flex items-center justify-between px-4 md:px-10 py-3 md:py-4 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-blue-100 relative"
        dir="ltr"
      >
        
        <div className="flex items-center gap-2">
          {!user ? (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#0875d1] to-[#0b4f86] px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:shadow-md md:px-5 md:text-base"
            >
              <LogIn size={16} />
              تسجيل دخول
            </button>
          ) : (
            <button
              onClick={() =>
                navigate(
                  user.dashboard ||
                    getHomeForRole(user.role) ||
                    "/beneficiary/home",
                )
              }
              className="rounded-xl bg-gradient-to-l from-[#0875d1] to-[#0b4f86] px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:shadow-md md:px-5 md:text-base"
            >
              لوحة التحكم
            </button>
          )}
        </div>

        
        <div className="hidden md:flex gap-6 lg:gap-8 text-gray-600 font-medium absolute left-1/2 -translate-x-1/2">
          {navbarData.links.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link)}
              className={`cursor-pointer text-sm lg:text-base transition pb-1 ${
                activeLink === link.title
                  ? "border-b-2 border-[#0875d1] font-bold text-[#0875d1]"
                  : "hover:text-[#0875d1]"
              }`}
            >
              {link.title}
            </button>
          ))}
        </div>

        
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => {
            navigate("/");
            setActiveLink("الرئيسية");
          }}
        >
          <span className="text-lg font-bold text-[#092f55] md:text-xl">
            {navbarData.siteName}
          </span>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5 md:h-12 md:w-12">
            <img
              src={navbarData.logo}
              alt="logo"
              className="w-full h-full object-contain drop-shadow-sm"
            />
          </div>
        </div>

        
        <button className="md:hidden" onClick={() => setMenuOpen(true)}>
          <Menu size={22} className="text-gray-700" />
        </button>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" dir="rtl">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />

          <div className="relative z-10 flex h-full w-64 flex-col bg-gradient-to-b from-[#061f3d] to-[#0875d1] p-6 text-white">
            <button
              className="absolute top-4 left-4 text-white/70 hover:text-white"
              onClick={() => setMenuOpen(false)}
            >
              <X size={22} />
            </button>

            <div className="mt-12 space-y-6">
              {navbarData.links.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link)}
                  className={`block text-base font-medium cursor-pointer transition ${
                    activeLink === link.title
                      ? "text-sky-200"
                      : "text-white hover:opacity-80"
                  }`}
                >
                  {link.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
